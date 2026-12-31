from typing import NamedTuple


class PlanLimits(NamedTuple):
    chatbots: int
    documents_per_chatbot: int


# Provisional until slice 05 (billing).
PLAN_LIMITS: dict[str, PlanLimits] = {
    "free": PlanLimits(chatbots=1, documents_per_chatbot=3),
    "starter": PlanLimits(chatbots=1, documents_per_chatbot=10),
    "pro": PlanLimits(chatbots=3, documents_per_chatbot=50),
    "agency": PlanLimits(chatbots=10, documents_per_chatbot=200),
}
