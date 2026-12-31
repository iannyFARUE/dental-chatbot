from fastapi import HTTPException

UNIQUE_VIOLATION = "23505"


def error_detail(code: str, message: str, limit: int | None = None) -> dict:
    """`code` drives the UI; `message` is safe to show to users."""
    detail: dict = {"code": code, "message": message}
    if limit is not None:
        detail["limit"] = limit
    return detail


def api_error(status_code: int, code: str, message: str, limit: int | None = None) -> HTTPException:
    return HTTPException(status_code=status_code, detail=error_detail(code, message, limit))


def file_too_large() -> HTTPException:
    return api_error(413, "file_too_large", "This file is too large. The limit is 10 MB.")
