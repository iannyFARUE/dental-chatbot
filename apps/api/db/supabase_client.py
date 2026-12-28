from functools import lru_cache

from supabase import Client, create_client

from core.config import settings


@lru_cache
def get_supabase() -> Client:
    """Service-role client. It bypasses RLS, so callers must filter by org_id themselves."""
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
