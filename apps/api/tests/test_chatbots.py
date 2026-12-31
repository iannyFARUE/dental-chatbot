from unittest.mock import MagicMock

import pytest
from postgrest.exceptions import APIError

from tests.conftest import ORG_ID, USER_ID

AUTH = {"Authorization": "Bearer token"}
CHATBOT_ID = "44444444-4444-4444-4444-444444444444"
URL = "/api/v1/chatbots"
CHATBOT = {
    "id": CHATBOT_ID,
    "org_id": ORG_ID,
    "name": "Reception Bot",
    "slug": "reception-bot",
    "status": "draft",
    "welcome_message": "Hi! How can I help you today?",
    "primary_color": "#4F46E5",
    "language": "en",
    "created_at": "2026-12-30T10:00:00+00:00",
    "updated_at": "2026-12-30T10:00:00+00:00",
}

pytestmark = pytest.mark.asyncio


def filters(query) -> set:
    return {call.args for call in query.eq.call_args_list}


async def test_create_with_only_a_name(client, supabase):
    insert = supabase.tables["chatbots"].insert
    insert.return_value.execute.return_value.data = [CHATBOT]
    res = await client.post(URL, headers=AUTH, json={"name": "  Reception Bot "})
    assert res.status_code == 201
    assert res.json()["slug"] == "reception-bot"
    # Everything else is left to the database defaults.
    insert.assert_called_once_with({"name": "Reception Bot", "org_id": ORG_ID, "created_by": USER_ID})


async def test_create_retries_a_slug_collision_once(client, supabase):
    collision = APIError({"code": "23505", "message": "duplicate key"})
    execute = supabase.tables["chatbots"].insert.return_value.execute
    execute.side_effect = [collision, MagicMock(data=[CHATBOT])]
    assert (await client.post(URL, headers=AUTH, json={"name": "Reception Bot"})).status_code == 201


@pytest.mark.parametrize(("plan", "limit"), [("free", 1), ("starter", 1), ("pro", 3), ("agency", 10)])
async def test_create_at_plan_limit(client, supabase, plan, limit):
    supabase.tables["users"].select.return_value.execute.return_value.data[0]["organisations"]["plan_tier"] = plan
    count = supabase.tables["chatbots"].select.return_value.execute.return_value
    count.count = limit
    res = await client.post(URL, headers=AUTH, json={"name": "Second Bot"})
    assert res.status_code == 403
    assert res.json()["detail"]["code"] == "plan_limit_reached"
    assert res.json()["detail"]["limit"] == limit
    supabase.tables["chatbots"].insert.assert_not_called()


@pytest.mark.parametrize(
    "body",
    [
        {"status": "active"},
        {"org_id": ORG_ID},
        {"slug": "new-slug"},
        {"name": None},
        {"name": "    "},
        {"name": "x" * 61},
        {"welcome_message": None},
        {"welcome_message": "x" * 281},
        {"primary_color": "red"},
        {"primary_color": None},
        {"language": "de"},
        {"language": None},
    ],
)
async def test_update_rejects_bad_fields(client, supabase, body):
    assert (await client.patch(f"{URL}/{CHATBOT_ID}", headers=AUTH, json=body)).status_code == 422
    supabase.tables["chatbots"].update.assert_not_called()


async def test_update_only_sends_changed_fields(client, supabase):
    update = supabase.tables["chatbots"].update
    update.return_value.execute.return_value.data = [{**CHATBOT, "name": "Front Desk"}]
    res = await client.patch(f"{URL}/{CHATBOT_ID}", headers=AUTH, json={"name": "Front Desk"})
    assert res.status_code == 200
    update.assert_called_once_with({"name": "Front Desk"})
    assert filters(update.return_value) == {("id", CHATBOT_ID), ("org_id", ORG_ID)}


async def test_update_with_empty_body_returns_chatbot(client, supabase):
    supabase.tables["chatbots"].select.return_value.execute.return_value.data = [CHATBOT]
    res = await client.patch(f"{URL}/{CHATBOT_ID}", headers=AUTH, json={})
    assert res.status_code == 200
    supabase.tables["chatbots"].update.assert_not_called()


async def test_other_orgs_chatbot_is_not_found(client):
    for res in (
        await client.patch(f"{URL}/{CHATBOT_ID}", headers=AUTH, json={"name": "Mine now"}),
        await client.delete(f"{URL}/{CHATBOT_ID}", headers=AUTH),
    ):
        assert res.status_code == 404
        assert res.json()["detail"]["code"] == "not_found"


async def test_member_cannot_delete(client, supabase):
    supabase.set_role("member")
    res = await client.delete(f"{URL}/{CHATBOT_ID}", headers=AUTH)
    assert res.status_code == 403
    assert res.json()["detail"]["code"] == "forbidden"
    supabase.tables["chatbots"].delete.assert_not_called()


@pytest.mark.parametrize("storage_error", [None, RuntimeError("storage is down")])
async def test_owner_delete_removes_files(client, supabase, storage_error):
    supabase.tables["documents"].select.return_value.execute.return_value.data = [
        {"storage_path": "a.pdf"},
        {"storage_path": "b.txt"},
    ]
    delete = supabase.tables["chatbots"].delete.return_value
    delete.execute.return_value.data = [CHATBOT]
    supabase.bucket.remove.side_effect = storage_error
    assert (await client.delete(f"{URL}/{CHATBOT_ID}", headers=AUTH)).status_code == 204
    assert filters(delete) == {("id", CHATBOT_ID), ("org_id", ORG_ID)}
    supabase.bucket.remove.assert_called_once_with(["a.pdf", "b.txt"])


async def test_requires_login(client):
    assert (await client.post(URL, json={"name": "Bot"})).status_code == 401


async def test_unexpected_error_is_readable_by_the_browser(client, supabase):
    supabase.tables["chatbots"].select.side_effect = RuntimeError("secret detail")
    res = await client.post(URL, headers={**AUTH, "Origin": "http://web.test"}, json={"name": "Bot"})
    assert res.status_code == 500
    assert res.json() == {"detail": {"code": "server_error", "message": "Something went wrong"}}
    assert res.headers["access-control-allow-origin"] == "http://web.test"
