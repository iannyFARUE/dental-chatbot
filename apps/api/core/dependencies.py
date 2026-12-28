from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import AuthError, AuthRetryableError

from db.supabase_client import get_supabase

security = HTTPBearer()

# Plain `def` on purpose: the supabase client is synchronous, and FastAPI runs
# sync dependencies in a threadpool instead of blocking the event loop.


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    supabase=Depends(get_supabase),
):
    try:
        result = supabase.auth.get_user(credentials.credentials)
    except AuthRetryableError:
        raise HTTPException(status_code=503, detail="Auth service unavailable")
    except AuthError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    if not result or not result.user:
        raise HTTPException(status_code=401, detail="Invalid token")
    return result.user


def get_current_profile(current_user=Depends(get_current_user), supabase=Depends(get_supabase)) -> dict:
    """The caller's public.users row, with their organisation embedded."""
    result = (
        supabase.table("users")
        .select("id, org_id, role, full_name, organisations(id, name, slug, plan_tier)")
        .eq("id", str(current_user.id))
        .limit(1)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="User org not found")
    return result.data[0]


def get_org_id(profile: dict = Depends(get_current_profile)) -> str:
    return profile["org_id"]


def require_owner(profile: dict = Depends(get_current_profile)) -> dict:
    if profile["role"] != "owner":
        raise HTTPException(status_code=403, detail="Only the clinic owner can do this")
    return profile
