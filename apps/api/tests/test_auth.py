from datetime import datetime, timedelta, timezone
from unittest.mock import patch

import pytest
from postgrest.exceptions import APIError
from supabase import AuthApiError, AuthWeakPasswordError

from services.invite_service import hash_token
from tests.conftest import ORG_ID, USER_ID

AUTH = {"Authorization": "Bearer token"}
ACCEPT_BODY = {"token": "raw-token", "full_name": "Mike Reeves", "password": "SecurePass123"}

pytestmark = pytest.mark.asyncio


@pytest.fixture
def send_email():
    with patch("services.invite_service.send_invite_email") as mock:
        yield mock


def set_invite(supabase, *, accepted=False, expires_in=timedelta(hours=1)):
    supabase.tables["invites"].select.return_value.execute.return_value.data = [
        {
            "id": "33333333-3333-3333-3333-333333333333",
            "org_id": ORG_ID,
            "email": "mike@example.com",
            "accepted": accepted,
            "expires_at": (datetime.now(timezone.utc) + expires_in).isoformat(),
        }
    ]


async def test_me_returns_user_and_org(client):
    res = await client.get("/api/v1/auth/me", headers=AUTH)
    assert res.status_code == 200
    assert res.json() == {
        "id": USER_ID,
        "email": "owner@example.com",
        "full_name": "Jane Smith",
        "role": "owner",
        "org": {
            "id": ORG_ID,
            "name": "Bright Smile Dental",
            "slug": "bright-smile-dental",
            "plan_tier": "free",
        },
    }


async def test_me_without_token(client):
    assert (await client.get("/api/v1/auth/me")).status_code == 401


async def test_me_with_invalid_token(client, supabase):
    supabase.auth.get_user.side_effect = AuthApiError("bad jwt", 403, "bad_jwt")
    assert (await client.get("/api/v1/auth/me", headers=AUTH)).status_code == 401


async def test_unexpected_error_is_not_exposed(client, supabase):
    supabase.auth.get_user.side_effect = RuntimeError("secret detail")
    res = await client.get("/api/v1/auth/me", headers=AUTH)
    assert res.status_code == 500
    assert "secret detail" not in res.text


async def test_invite_emails_raw_token_and_stores_only_the_hash(client, supabase, send_email):
    res = await client.post("/api/v1/auth/invite", headers=AUTH, json={"email": "Mike@example.com"})
    assert res.status_code == 201
    to, org_name, token = send_email.call_args.args
    row = supabase.tables["invites"].insert.call_args.args[0]
    assert (to, org_name) == ("mike@example.com", "Bright Smile Dental")
    assert row["org_id"] == ORG_ID
    assert row["token_hash"] == hash_token(token)
    assert token not in row.values()


async def test_invite_requires_owner(client, supabase, send_email):
    supabase.set_role("member")
    res = await client.post("/api/v1/auth/invite", headers=AUTH, json={"email": "mike@example.com"})
    assert res.status_code == 403
    send_email.assert_not_called()


async def test_invite_existing_member(client, supabase, send_email):
    supabase.rpc.return_value.execute.return_value.data = True
    res = await client.post("/api/v1/auth/invite", headers=AUTH, json={"email": "mike@example.com"})
    assert res.status_code == 409
    send_email.assert_not_called()


async def test_invite_already_pending(client, supabase, send_email):
    supabase.tables["invites"].insert.return_value.execute.side_effect = APIError({"code": "23505"})
    res = await client.post("/api/v1/auth/invite", headers=AUTH, json={"email": "mike@example.com"})
    assert res.status_code == 409
    send_email.assert_not_called()


async def test_invite_is_removed_when_email_fails(client, supabase, send_email):
    send_email.side_effect = RuntimeError("resend down")
    deletes = supabase.tables["invites"].delete
    res = await client.post("/api/v1/auth/invite", headers=AUTH, json={"email": "mike@example.com"})
    assert res.status_code == 502
    assert deletes.call_count == 2  # expired invites, then the one just created


async def test_accept_invite_creates_confirmed_user(client, supabase):
    set_invite(supabase)
    res = await client.post("/api/v1/auth/accept-invite", json=ACCEPT_BODY)
    assert res.status_code == 201
    created = supabase.auth.admin.create_user.call_args.args[0]
    claimed = supabase.tables["invites"].update.call_args.args[0]["claimed_user_id"]
    assert created["id"] == claimed == res.json()["user_id"]
    assert created["email"] == "mike@example.com"
    assert created["email_confirm"] is True
    assert res.json()["org_id"] == ORG_ID
    assert res.json()["email"] == "mike@example.com"


async def test_accept_invite_unknown_token(client, supabase):
    supabase.tables["invites"].select.return_value.execute.return_value.data = []
    assert (await client.post("/api/v1/auth/accept-invite", json=ACCEPT_BODY)).status_code == 404


@pytest.mark.parametrize("state", [{"accepted": True}, {"expires_in": timedelta(hours=-1)}])
async def test_accept_invite_used_or_expired(client, supabase, state):
    set_invite(supabase, **state)
    assert (await client.post("/api/v1/auth/accept-invite", json=ACCEPT_BODY)).status_code == 410
    supabase.auth.admin.create_user.assert_not_called()


@pytest.mark.parametrize(
    ("error", "status"),
    [
        (AuthApiError("exists", 422, "email_exists"), 409),
        (AuthWeakPasswordError("weak", 422, ["characters"]), 422),
    ],
)
async def test_accept_invite_auth_errors(client, supabase, error, status):
    set_invite(supabase)
    supabase.auth.admin.create_user.side_effect = error
    assert (await client.post("/api/v1/auth/accept-invite", json=ACCEPT_BODY)).status_code == status
