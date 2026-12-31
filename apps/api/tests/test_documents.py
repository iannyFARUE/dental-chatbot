import hashlib
import io
import re
import zipfile
from datetime import datetime, timedelta, timezone

import jwt
import pytest
from postgrest.exceptions import APIError

from core.config import MAX_UPLOAD_BYTES, settings
from core.middleware import MAX_UPLOAD_BODY_BYTES
from services.upload_pass_service import UploadPass, create_upload_pass
from tests.conftest import ORG_ID, USER_ID

AUTH = {"Authorization": "Bearer token"}
CHATBOT_ID = "44444444-4444-4444-4444-444444444444"
DOCUMENT_ID = "55555555-5555-5555-5555-555555555555"
URL = "/api/v1/documents"
PDF = b"%PDF-1.7 clinic FAQ"

pytestmark = pytest.mark.asyncio


def make_docx(member: str = "word/document.xml") -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr(member, "<xml/>")
    return buffer.getvalue()


def bearer(token: str) -> dict:
    return {"Authorization": f"Bearer {token}", "Origin": "http://web.test"}


@pytest.fixture
def upload_headers() -> dict:
    return bearer(create_upload_pass(UploadPass(USER_ID, ORG_ID, CHATBOT_ID)))


@pytest.fixture
def chatbot(supabase):
    row = {"id": CHATBOT_ID, "org_id": ORG_ID, "organisations": {"plan_tier": "free"}}
    supabase.tables["chatbots"].select.return_value.execute.return_value.data = [row]
    return row


@pytest.fixture
def insert(supabase, chatbot):
    """The documents insert, which returns whatever row it is given."""
    mock = supabase.tables["documents"].insert
    query = mock.return_value

    def store(row):
        saved = {**row, "status": "uploaded", "created_at": "2026-12-30T10:00:00+00:00"}
        query.execute.return_value.data = [saved]
        return query

    mock.side_effect = store
    return mock


def assert_error(res, status: int, code: str) -> None:
    assert (res.status_code, res.json()["detail"]["code"]) == (status, code)
    assert res.headers["access-control-allow-origin"] == "http://web.test"


@pytest.mark.parametrize(
    ("filename", "content", "ext"),
    [
        ("FAQ.pdf", PDF, "pdf"),
        ("Services.DOCX", make_docx(), "docx"),
        ("policy.txt", "Café hours".encode(), "txt"),
        ("bom.txt", b"\xef\xbb\xbfHours", "txt"),
    ],
)
async def test_upload(client, supabase, insert, upload_headers, filename, content, ext):
    res = await client.post(URL, headers=upload_headers, files={"file": (filename, content)})
    assert res.status_code == 201
    assert res.json()["filename"] == filename
    assert res.json()["status"] == "uploaded"

    row = insert.call_args.args[0]
    assert (row["org_id"], row["chatbot_id"], row["uploaded_by"]) == (ORG_ID, CHATBOT_ID, USER_ID)
    assert row["content_hash"] == hashlib.sha256(content).hexdigest()
    path, data, _ = supabase.bucket.upload.call_args.args
    assert re.fullmatch(rf"{ORG_ID}/{CHATBOT_ID}/[0-9a-f-]{{36}}\.{ext}", path)
    assert (path, data) == (row["storage_path"], content)


@pytest.mark.parametrize(
    ("filename", "content"),
    [
        ("virus.pdf", b"MZ\x90\x00 this is an exe"),
        ("virus.exe", b"MZ\x90\x00"),
        ("noextension", PDF),
        ("sheet.docx", make_docx("xl/workbook.xml")),
        ("broken.docx", b"PK\x03\x04 not really a zip"),
        ("windows.txt", "Café".encode("cp1252")),
        ("binary.txt", b"abc\x00def"),
    ],
)
async def test_unsupported_type(client, supabase, chatbot, upload_headers, filename, content):
    res = await client.post(URL, headers=upload_headers, files={"file": (filename, content)})
    assert_error(res, 415, "unsupported_file_type")
    supabase.bucket.upload.assert_not_called()


async def test_empty_file(client, chatbot, upload_headers):
    res = await client.post(URL, headers=upload_headers, files={"file": ("FAQ.pdf", b"")})
    assert_error(res, 400, "empty_file")


async def test_exactly_10_mb_is_allowed(client, insert, upload_headers):
    content = PDF.ljust(MAX_UPLOAD_BYTES, b"x")
    res = await client.post(URL, headers=upload_headers, files={"file": ("FAQ.pdf", content)})
    assert res.status_code == 201


async def test_one_byte_over_10_mb(client, chatbot, upload_headers):
    content = PDF.ljust(MAX_UPLOAD_BYTES + 1, b"x")
    res = await client.post(URL, headers=upload_headers, files={"file": ("FAQ.pdf", content)})
    assert_error(res, 413, "file_too_large")


@pytest.mark.parametrize("declares_length", [True, False])
async def test_oversize_body_is_rejected_before_it_is_read(client, declares_length):
    chunk = b"x" * (1024 * 1024)
    sent = 0

    async def body():
        nonlocal sent
        yield b'--b\r\nContent-Disposition: form-data; name="file"; filename="big.pdf"\r\n\r\n'
        for _ in range(100):
            sent += len(chunk)
            yield chunk

    headers = {"Origin": "http://web.test", "Content-Type": "multipart/form-data; boundary=b"}
    if declares_length:
        headers["Content-Length"] = str(100 * len(chunk))
    res = await client.post(URL, headers=headers, content=body())  # no upload pass
    assert_error(res, 413, "file_too_large")
    assert sent <= (0 if declares_length else MAX_UPLOAD_BODY_BYTES + len(chunk))


async def test_duplicate(client, supabase, chatbot, upload_headers):
    select = supabase.tables["documents"].select.return_value
    select.execute.return_value.data = [{"id": DOCUMENT_ID}]
    res = await client.post(URL, headers=upload_headers, files={"file": ("FAQ.pdf", PDF)})
    assert_error(res, 409, "duplicate_document")
    # Scoped to this chatbot, so another chatbot can have the same file.
    assert ("chatbot_id", CHATBOT_ID) in {call.args for call in select.eq.call_args_list}
    supabase.bucket.upload.assert_not_called()


@pytest.mark.parametrize(
    ("error", "status", "code"),
    [
        (APIError({"code": "23505", "message": "duplicate key"}), 409, "duplicate_document"),
        (RuntimeError("database is down"), 500, "server_error"),
    ],
)
async def test_failed_insert_removes_the_file(client, supabase, chatbot, upload_headers, error, status, code):
    supabase.tables["documents"].insert.return_value.execute.side_effect = error
    res = await client.post(URL, headers=upload_headers, files={"file": ("FAQ.pdf", PDF)})
    assert_error(res, status, code)
    supabase.bucket.remove.assert_called_once_with([supabase.bucket.upload.call_args.args[0]])


@pytest.mark.parametrize(("plan", "limit"), [("free", 3), ("starter", 10), ("pro", 50), ("agency", 200)])
async def test_plan_limit(client, supabase, chatbot, upload_headers, plan, limit):
    chatbot["organisations"]["plan_tier"] = plan
    supabase.tables["documents"].select.return_value.execute.return_value.count = limit
    res = await client.post(URL, headers=upload_headers, files={"file": ("FAQ.pdf", PDF)})
    assert_error(res, 403, "plan_limit_reached")
    assert res.json()["detail"]["limit"] == limit


def signed(secret: str | None = None, **claims) -> str:
    base = {
        "sub": USER_ID,
        "org_id": ORG_ID,
        "chatbot_id": CHATBOT_ID,
        "aud": "document-upload",
        "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
    }
    return jwt.encode({**base, **claims}, secret or settings.upload_pass_secret, algorithm="HS256")


@pytest.mark.parametrize(
    "headers",
    [
        {"Origin": "http://web.test"},
        bearer("not-a-jwt"),
        bearer(signed(exp=datetime.now(timezone.utc) - timedelta(seconds=1))),
        bearer(signed(secret="another-secret-that-is-32-characters-long")),
        bearer(signed(aud="authenticated")),  # what a Supabase access token carries
    ],
    ids=["missing", "garbage", "expired", "tampered", "access-token"],
)
async def test_invalid_upload_pass(client, supabase, chatbot, headers):
    res = await client.post(URL, headers=headers, files={"file": ("FAQ.pdf", PDF)})
    assert_error(res, 401, "invalid_upload_pass")
    supabase.bucket.upload.assert_not_called()


async def test_issued_pass_uploads_to_its_chatbot(client, insert):
    res = await client.post(f"{URL}/upload-pass", headers=AUTH, json={"chatbot_id": CHATBOT_ID})
    assert res.status_code == 201
    headers = bearer(res.json()["upload_pass"])
    res = await client.post(URL, headers=headers, files={"file": ("FAQ.pdf", PDF)})
    assert res.json()["chatbot_id"] == CHATBOT_ID


async def test_other_orgs_chatbot_is_not_found(client, supabase, upload_headers):
    res = await client.post(f"{URL}/upload-pass", headers=AUTH, json={"chatbot_id": CHATBOT_ID})
    assert res.status_code == 404
    res = await client.post(URL, headers=upload_headers, files={"file": ("FAQ.pdf", PDF)})
    assert_error(res, 404, "not_found")
    query = supabase.tables["chatbots"].select.return_value
    assert ("org_id", ORG_ID) in {call.args for call in query.eq.call_args_list}


async def test_download_url_uses_original_filename(client, supabase):
    supabase.tables["documents"].select.return_value.execute.return_value.data = [
        {"filename": "Our FAQ.pdf", "storage_path": "org/bot/doc.pdf"}
    ]
    supabase.bucket.create_signed_url.return_value = {"signedURL": "https://signed.test"}
    res = await client.get(f"{URL}/{DOCUMENT_ID}/download-url", headers=AUTH)
    assert res.json() == {"url": "https://signed.test"}
    supabase.bucket.create_signed_url.assert_called_once_with("org/bot/doc.pdf", 60, {"download": "Our FAQ.pdf"})


async def test_delete_removes_row_then_file(client, supabase):
    delete = supabase.tables["documents"].delete.return_value
    delete.execute.return_value.data = [{"storage_path": "org/bot/doc.pdf"}]
    assert (await client.delete(f"{URL}/{DOCUMENT_ID}", headers=AUTH)).status_code == 204
    assert {call.args for call in delete.eq.call_args_list} == {("id", DOCUMENT_ID), ("org_id", ORG_ID)}
    supabase.bucket.remove.assert_called_once_with(["org/bot/doc.pdf"])


async def test_other_orgs_document_is_not_found(client, supabase):
    assert (await client.get(f"{URL}/{DOCUMENT_ID}/download-url", headers=AUTH)).status_code == 404
    assert (await client.delete(f"{URL}/{DOCUMENT_ID}", headers=AUTH)).status_code == 404
    supabase.bucket.remove.assert_not_called()
