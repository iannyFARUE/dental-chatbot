import hashlib
import io
import zipfile
from typing import BinaryIO
from uuid import UUID, uuid4

from fastapi import HTTPException
from postgrest.exceptions import APIError
from supabase import Client

from core.config import MAX_UPLOAD_BYTES
from core.errors import UNIQUE_VIOLATION, api_error, file_too_large
from core.plans import PLAN_LIMITS
from services.chatbot_service import get_chatbot_for_org
from services.storage_service import create_download_url, remove_files, save_file
from services.upload_pass_service import UploadPass

CONTENT_TYPES = {
    "pdf": "application/pdf",
    "txt": "text/plain; charset=utf-8",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}
MAX_FILENAME_LENGTH = 255


def upload_document(supabase: Client, upload_pass: UploadPass, filename: str, file: BinaryIO) -> dict:
    """Cheap checks first. See "Upload processing order" in docs/specs/02-onboarding.md."""
    chatbot = get_chatbot_for_org(supabase, upload_pass.chatbot_id, upload_pass.org_id)
    org_id, chatbot_id = chatbot["org_id"], chatbot["id"]
    check_document_limit(supabase, chatbot)

    data = file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise file_too_large()
    if not data:
        raise api_error(400, "empty_file", "This file is empty.")
    file_ext = check_file_type(filename, data)

    content_hash = hashlib.sha256(data).hexdigest()
    existing = (
        supabase.table("documents")
        .select("id")
        .eq("org_id", org_id)
        .eq("chatbot_id", chatbot_id)
        .eq("content_hash", content_hash)
        .limit(1)
        .execute()
        .data
    )
    if existing:
        raise duplicate_document()

    document_id = str(uuid4())
    storage_path = f"{org_id}/{chatbot_id}/{document_id}.{file_ext}"
    save_file(supabase, storage_path, data, CONTENT_TYPES[file_ext])
    row = {
        "id": document_id,
        "org_id": org_id,
        "chatbot_id": chatbot_id,
        "filename": clean_filename(filename),
        "file_ext": file_ext,
        "size_bytes": len(data),
        "content_hash": content_hash,
        "storage_path": storage_path,
        "uploaded_by": upload_pass.user_id,
    }
    try:
        return supabase.table("documents").insert(row).execute().data[0]
    except Exception as error:
        remove_files(supabase, [storage_path])
        if isinstance(error, APIError) and error.code == UNIQUE_VIOLATION:
            raise duplicate_document()  # the same file was uploaded twice at once
        raise


def check_document_limit(supabase: Client, chatbot: dict) -> None:
    limit = PLAN_LIMITS[chatbot["organisations"]["plan_tier"]].documents_per_chatbot
    count = (
        supabase.table("documents")
        .select("id", count="exact")
        .eq("org_id", chatbot["org_id"])
        .eq("chatbot_id", chatbot["id"])
        .execute()
        .count
    )
    if count >= limit:
        raise api_error(403, "plan_limit_reached", f"Your plan allows {limit} documents per chatbot.", limit)


def check_file_type(filename: str, data: bytes) -> str:
    """Returns the extension if the content matches it. The browser's MIME type is never trusted."""
    file_ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if file_ext not in CONTENT_TYPES:
        raise unsupported_file_type("Only PDF, TXT and DOCX files are supported.")
    if file_ext == "pdf" and not data.startswith(b"%PDF-"):
        raise unsupported_file_type("This file isn't a valid PDF.")
    if file_ext == "docx" and not is_docx(data):
        raise unsupported_file_type("This file isn't a valid Word document (DOCX).")
    if file_ext == "txt" and not is_utf8_text(data):
        raise unsupported_file_type("Save this text file with UTF-8 encoding and try again.")
    return file_ext


def is_docx(data: bytes) -> bool:
    if not data.startswith(b"PK\x03\x04"):
        return False
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            return "word/document.xml" in archive.namelist()
    except (zipfile.BadZipFile, ValueError, NotImplementedError):
        return False


def is_utf8_text(data: bytes) -> bool:
    try:
        return "\x00" not in data.decode("utf-8")
    except UnicodeDecodeError:
        return False


def clean_filename(filename: str) -> str:
    """Display only. Postgres can't store null characters, and control characters are never wanted."""
    return "".join(char for char in filename if char.isprintable())[-MAX_FILENAME_LENGTH:]


def get_document_for_org(supabase: Client, document_id: UUID, org_id: str) -> dict:
    rows = (
        supabase.table("documents")
        .select("filename, storage_path")
        .eq("id", str(document_id))
        .eq("org_id", org_id)
        .limit(1)
        .execute()
        .data
    )
    if not rows:
        raise document_not_found()
    return rows[0]


def get_download_url(supabase: Client, document_id: UUID, org_id: str) -> str:
    document = get_document_for_org(supabase, document_id, org_id)
    return create_download_url(supabase, document["storage_path"], document["filename"])


def delete_document(supabase: Client, document_id: UUID, org_id: str) -> None:
    rows = supabase.table("documents").delete().eq("id", str(document_id)).eq("org_id", org_id).execute().data
    if not rows:
        raise document_not_found()
    remove_files(supabase, [rows[0]["storage_path"]])


def unsupported_file_type(message: str) -> HTTPException:
    return api_error(415, "unsupported_file_type", message)


def duplicate_document() -> HTTPException:
    return api_error(409, "duplicate_document", "This chatbot already has this document.")


def document_not_found() -> HTTPException:
    return api_error(404, "not_found", "Document not found")
