from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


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
