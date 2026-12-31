from datetime import datetime, timedelta, timezone
from typing import NamedTuple

import jwt

from core.config import settings
from core.errors import api_error

ALGORITHM = "HS256"
AUDIENCE = "document-upload"
TTL = timedelta(minutes=5)


class UploadPass(NamedTuple):
    user_id: str
    org_id: str
    chatbot_id: str


def create_upload_pass(upload_pass: UploadPass) -> str:
    claims = {
        "sub": upload_pass.user_id,
        "org_id": upload_pass.org_id,
        "chatbot_id": upload_pass.chatbot_id,
        "aud": AUDIENCE,
        "exp": datetime.now(timezone.utc) + TTL,
    }
    return jwt.encode(claims, settings.upload_pass_secret, algorithm=ALGORITHM)


def verify_upload_pass(token: str) -> UploadPass:
    try:
        claims = jwt.decode(
            token,
            settings.upload_pass_secret,
            algorithms=[ALGORITHM],
            audience=AUDIENCE,
            options={"require": ["sub", "org_id", "chatbot_id", "aud", "exp"]},
        )
    except jwt.InvalidTokenError:
        raise api_error(401, "invalid_upload_pass", "This upload has expired. Please try again.")
    return UploadPass(user_id=claims["sub"], org_id=claims["org_id"], chatbot_id=claims["chatbot_id"])
