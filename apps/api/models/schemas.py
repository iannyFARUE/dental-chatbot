from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints


class OrgResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: str
    plan_tier: Literal["free", "starter", "pro", "agency"]


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    full_name: str | None
    role: Literal["owner", "member"]
    org: OrgResponse


class InviteRequest(BaseModel):
    email: EmailStr


class MessageResponse(BaseModel):
    message: str


class AcceptInviteRequest(BaseModel):
    token: str = Field(min_length=1, max_length=200)
    full_name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=8, max_length=72)


class AcceptInviteResponse(BaseModel):
    user_id: UUID
    org_id: UUID
    email: str  # lets the web app sign the new member in


ChatbotName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=60)]
WelcomeMessage = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=280)]
HexColor = Annotated[str, StringConstraints(pattern=r"^#[0-9A-Fa-f]{6}$")]
Language = Literal["en", "es", "fr"]

# Optional fields are typed without `| None`: they can be left out, but an explicit null is a 422
# instead of a database error. Always read these with model_dump(exclude_unset=True).


class CreateChatbotRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: ChatbotName
    welcome_message: WelcomeMessage = None  # the database fills in defaults
    primary_color: HexColor = None
    language: Language = None


class UpdateChatbotRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")  # rejects status, org_id, slug

    name: ChatbotName = None
    welcome_message: WelcomeMessage = None
    primary_color: HexColor = None
    language: Language = None


class ChatbotResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    org_id: UUID
    name: str
    slug: str
    status: Literal["draft", "active"]
    welcome_message: str
    primary_color: str
    language: str
    created_at: datetime
    updated_at: datetime


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    chatbot_id: UUID
    filename: str
    file_ext: Literal["pdf", "txt", "docx"]
    size_bytes: int
    status: Literal["uploaded", "processing", "ready", "failed"]
    created_at: datetime


class UploadPassRequest(BaseModel):
    chatbot_id: UUID


class UploadPassResponse(BaseModel):
    upload_pass: str


class DownloadUrlResponse(BaseModel):
    url: str
