from uuid import UUID

from postgrest.exceptions import APIError
from supabase import Client

from core.errors import UNIQUE_VIOLATION, api_error
from core.plans import PLAN_LIMITS
from models.schemas import CreateChatbotRequest, UpdateChatbotRequest
from services.storage_service import remove_files


def get_chatbot_for_org(supabase: Client, chatbot_id: UUID | str, org_id: str) -> dict:
    """The chatbot, with its organisation's plan embedded."""
    rows = (
        supabase.table("chatbots")
        .select("*, organisations(plan_tier)")
        .eq("id", str(chatbot_id))
        .eq("org_id", org_id)
        .limit(1)
        .execute()
        .data
    )
    if not rows:
        raise chatbot_not_found()
    return rows[0]


def create_chatbot(supabase: Client, profile: dict, body: CreateChatbotRequest) -> dict:
    org_id = profile["org_id"]
    limit = PLAN_LIMITS[profile["organisations"]["plan_tier"]].chatbots
    count = supabase.table("chatbots").select("id", count="exact").eq("org_id", org_id).execute().count
    if count >= limit:
        noun = "chatbot" if limit == 1 else "chatbots"
        raise api_error(403, "plan_limit_reached", f"Your plan allows {limit} {noun}.", limit)

    row = {**body.model_dump(exclude_unset=True), "org_id": org_id, "created_by": profile["id"]}
    try:
        return supabase.table("chatbots").insert(row).execute().data[0]
    except APIError as error:
        if error.code != UNIQUE_VIOLATION:
            raise
        # Two creates picked the same slug at once. The trigger picks the next free one this time.
        return supabase.table("chatbots").insert(row).execute().data[0]


def update_chatbot(supabase: Client, chatbot_id: UUID, org_id: str, body: UpdateChatbotRequest) -> dict:
    changes = body.model_dump(exclude_unset=True)
    if not changes:
        return get_chatbot_for_org(supabase, chatbot_id, org_id)
    rows = supabase.table("chatbots").update(changes).eq("id", str(chatbot_id)).eq("org_id", org_id).execute().data
    if not rows:
        raise chatbot_not_found()
    return rows[0]


def delete_chatbot(supabase: Client, chatbot_id: UUID, org_id: str) -> None:
    documents = (
        supabase.table("documents")
        .select("storage_path")
        .eq("chatbot_id", str(chatbot_id))
        .eq("org_id", org_id)
        .execute()
        .data
    )
    # Documents cascade with the row. Files go last: an orphaned file is harmless, a row without its file isn't.
    rows = supabase.table("chatbots").delete().eq("id", str(chatbot_id)).eq("org_id", org_id).execute().data
    if not rows:
        raise chatbot_not_found()
    remove_files(supabase, [document["storage_path"] for document in documents])


def chatbot_not_found():
    return api_error(404, "not_found", "Chatbot not found")
