from uuid import UUID

from fastapi import APIRouter, Depends

from core.dependencies import get_current_profile, get_org_id
from core.errors import api_error
from db.supabase_client import get_supabase
from models.schemas import ChatbotResponse, CreateChatbotRequest, UpdateChatbotRequest
from services import chatbot_service

router = APIRouter()


@router.post("", response_model=ChatbotResponse, status_code=201)
def create_chatbot(
    body: CreateChatbotRequest,
    profile: dict = Depends(get_current_profile),
    supabase=Depends(get_supabase),
):
    return chatbot_service.create_chatbot(supabase, profile, body)


@router.patch("/{chatbot_id}", response_model=ChatbotResponse)
def update_chatbot(
    chatbot_id: UUID,
    body: UpdateChatbotRequest,
    org_id: str = Depends(get_org_id),
    supabase=Depends(get_supabase),
):
    return chatbot_service.update_chatbot(supabase, chatbot_id, org_id, body)


@router.delete("/{chatbot_id}", status_code=204)
def delete_chatbot(
    chatbot_id: UUID,
    profile: dict = Depends(get_current_profile),
    supabase=Depends(get_supabase),
):
    if profile["role"] != "owner":
        raise api_error(403, "forbidden", "Only the clinic owner can delete a chatbot")
    chatbot_service.delete_chatbot(supabase, chatbot_id, profile["org_id"])
