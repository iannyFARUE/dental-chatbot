import hashlib
import logging
import secrets
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import HTTPException
from postgrest.exceptions import APIError
from supabase import AuthApiError, AuthWeakPasswordError, Client

from core.errors import UNIQUE_VIOLATION
from models.schemas import AcceptInviteRequest, AcceptInviteResponse
from services.email_service import send_invite_email

logger = logging.getLogger(__name__)

INVITE_TTL = timedelta(hours=48)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_invite(supabase: Client, org_id: str, org_name: str, invited_by: str, email: str) -> None:
    email = email.lower()
    params = {"p_org_id": org_id, "p_email": email}
    if supabase.rpc("is_org_member_email", params).execute().data:
        raise HTTPException(status_code=409, detail="This person is already in your clinic")

    now = datetime.now(timezone.utc)
    # An expired invite still counts as pending in the unique index, so clear it before re-inviting.
    (
        supabase.table("invites")
        .delete()
        .eq("org_id", org_id)
        .eq("email", email)
        .eq("accepted", False)
        .lt("expires_at", now.isoformat())
        .execute()
    )

    token = secrets.token_urlsafe(32)
    row = {
        "org_id": org_id,
        "email": email,
        "token_hash": hash_token(token),
        "invited_by": invited_by,
        "expires_at": (now + INVITE_TTL).isoformat(),
    }
    try:
        invite = supabase.table("invites").insert(row).execute().data[0]
    except APIError as error:
        if error.code == UNIQUE_VIOLATION:
            raise HTTPException(status_code=409, detail="An invite is already pending for this email")
        raise

    try:
        send_invite_email(email, org_name, token)
    except Exception:
        # Without this the pending invite would block the owner from trying again.
        logger.exception("Invite email failed to send")
        supabase.table("invites").delete().eq("id", invite["id"]).eq("org_id", org_id).execute()
        raise HTTPException(status_code=502, detail="The invite email couldn't be sent")


def accept_invite(supabase: Client, body: AcceptInviteRequest) -> AcceptInviteResponse:
    rows = (
        supabase.table("invites")
        .select("id, org_id, email, accepted, expires_at")
        .eq("token_hash", hash_token(body.token))
        .limit(1)
        .execute()
        .data
    )
    if not rows:
        raise HTTPException(status_code=404, detail="Invite not found")
    invite = rows[0]
    if invite["accepted"] or datetime.fromisoformat(invite["expires_at"]) <= datetime.now(timezone.utc):
        raise HTTPException(status_code=410, detail="This invite has expired or was already used")

    # The auth.users trigger finds the invite by this id, then marks it accepted and adds the
    # member row in the same transaction.
    user_id = str(uuid4())
    supabase.table("invites").update({"claimed_user_id": user_id}).eq("id", invite["id"]).execute()

    try:
        supabase.auth.admin.create_user(
            {
                "id": user_id,
                "email": invite["email"],
                "password": body.password,
                "email_confirm": True,  # opening the emailed link proves they own the address
                "user_metadata": {"full_name": body.full_name},
            }
        )
    except AuthWeakPasswordError:
        raise HTTPException(status_code=422, detail="Password doesn't meet the policy")
    except AuthApiError as error:
        if error.code in ("email_exists", "user_already_exists"):
            raise HTTPException(status_code=409, detail="An account with this email already exists")
        if error.code == "weak_password":
            raise HTTPException(status_code=422, detail="Password doesn't meet the policy")
        raise
    return AcceptInviteResponse(user_id=user_id, org_id=invite["org_id"], email=invite["email"])
