import logging

from supabase import Client

logger = logging.getLogger(__name__)

BUCKET = "documents"
SIGNED_URL_SECONDS = 60


def save_file(supabase: Client, path: str, data: bytes, content_type: str) -> None:
    supabase.storage.from_(BUCKET).upload(path, data, {"content-type": content_type})


def remove_files(supabase: Client, paths: list[str]) -> None:
    """Best effort. A file left behind is harmless, so a failure is only logged."""
    if not paths:
        return
    try:
        supabase.storage.from_(BUCKET).remove(paths)
    except Exception:
        logger.exception("Couldn't delete %d stored file(s)", len(paths))


def create_download_url(supabase: Client, path: str, filename: str) -> str:
    options = {"download": filename}
    return supabase.storage.from_(BUCKET).create_signed_url(path, SIGNED_URL_SECONDS, options)["signedURL"]
