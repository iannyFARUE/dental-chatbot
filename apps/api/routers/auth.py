from fastapi import APIRouter, Depends

from core.dependencies import get_current_profile, get_current_user, get_org_id, require_owner
from db.supabase_client import get_supabase
from models.schemas import (
    AcceptInviteRequest,
    AcceptInviteResponse,
    InviteRequest,
    MessageResponse,
    OrgResponse,
    UserResponse,
)
from services import invite_service

router = APIRouter()


@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user), profile: dict = Depends(get_current_profile)):
    return UserResponse(
        id=profile["id"],
        email=current_user.email,
        full_name=profile["full_name"],
        role=profile["role"],
        org=OrgResponse(**profile["organisations"]),
    )


@router.post("/invite", response_model=MessageResponse, status_code=201)
def invite_member(
    body: InviteRequest,
    owner: dict = Depends(require_owner),
    org_id: str = Depends(get_org_id),
    supabase=Depends(get_supabase),
):
    invite_service.create_invite(supabase, org_id, owner["organisations"]["name"], owner["id"], body.email)
    return MessageResponse(message="Invite sent")


@router.post("/accept-invite", response_model=AcceptInviteResponse, status_code=201)
def accept_invite(body: AcceptInviteRequest, supabase=Depends(get_supabase)):
    return invite_service.accept_invite(supabase, body)
