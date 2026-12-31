from uuid import UUID

from fastapi import APIRouter, Depends, UploadFile
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from core.dependencies import get_current_profile, get_org_id
from db.supabase_client import get_supabase
from models.schemas import DocumentResponse, DownloadUrlResponse, UploadPassRequest, UploadPassResponse
from services import document_service
from services.chatbot_service import get_chatbot_for_org
from services.upload_pass_service import UploadPass, create_upload_pass, verify_upload_pass

router = APIRouter()
upload_pass_security = HTTPBearer(auto_error=False, scheme_name="UploadPass")


def get_upload_pass(credentials: HTTPAuthorizationCredentials | None = Depends(upload_pass_security)) -> UploadPass:
    return verify_upload_pass(credentials.credentials if credentials else "")


@router.post("/upload-pass", response_model=UploadPassResponse, status_code=201)
def issue_upload_pass(
    body: UploadPassRequest,
    profile: dict = Depends(get_current_profile),
    supabase=Depends(get_supabase),
):
    """Lets the browser upload one file without ever seeing the user's access token."""
    chatbot = get_chatbot_for_org(supabase, body.chatbot_id, profile["org_id"])
    upload_pass = UploadPass(user_id=profile["id"], org_id=chatbot["org_id"], chatbot_id=chatbot["id"])
    return UploadPassResponse(upload_pass=create_upload_pass(upload_pass))


@router.post("", response_model=DocumentResponse, status_code=201)
def upload_document(
    file: UploadFile,
    upload_pass: UploadPass = Depends(get_upload_pass),
    supabase=Depends(get_supabase),
):
    return document_service.upload_document(supabase, upload_pass, file.filename or "", file.file)


@router.get("/{document_id}/download-url", response_model=DownloadUrlResponse)
def get_download_url(document_id: UUID, org_id: str = Depends(get_org_id), supabase=Depends(get_supabase)):
    return DownloadUrlResponse(url=document_service.get_download_url(supabase, document_id, org_id))


@router.delete("/{document_id}", status_code=204)
def delete_document(document_id: UUID, org_id: str = Depends(get_org_id), supabase=Depends(get_supabase)):
    document_service.delete_document(supabase, document_id, org_id)
