import os

# Set before the app is imported, so tests never use the real .env.
os.environ["SUPABASE_URL"] = "http://supabase.test"
os.environ["SUPABASE_SERVICE_ROLE_KEY"] = "test-key"
os.environ["RESEND_API_KEY"] = "test-key"
os.environ["UPLOAD_PASS_SECRET"] = "test-upload-pass-secret-of-32-chars-or-more"
os.environ["WEB_URL"] = "http://web.test"

from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from db.supabase_client import get_supabase
from main import app

USER_ID = "11111111-1111-1111-1111-111111111111"
ORG_ID = "22222222-2222-2222-2222-222222222222"


class FakeSupabase:
    """Every query on a table shares one chainable mock, so tests set results per operation."""

    def __init__(self):
        self.auth = MagicMock()
        self.auth.get_user.return_value = SimpleNamespace(
            user=SimpleNamespace(id=USER_ID, email="owner@example.com")
        )
        self.rpc = MagicMock()
        self.rpc.return_value.execute.return_value.data = False
        self.tables = {name: self._table() for name in ("users", "invites", "chatbots", "documents")}
        self.storage = MagicMock()
        self.bucket = self.storage.from_.return_value
        self.set_role("owner")

    @staticmethod
    def _table() -> MagicMock:
        table = MagicMock()
        for operation in ("select", "insert", "update", "delete"):
            query = getattr(table, operation).return_value
            for step in ("eq", "lt", "limit"):
                getattr(query, step).return_value = query
            if operation != "insert":  # nothing matches unless a test says so
                query.execute.return_value.data = []
                query.execute.return_value.count = 0
        return table

    def table(self, name: str) -> MagicMock:
        return self.tables[name]

    def set_role(self, role: str) -> None:
        self.tables["users"].select.return_value.execute.return_value.data = [
            {
                "id": USER_ID,
                "org_id": ORG_ID,
                "role": role,
                "full_name": "Jane Smith",
                "organisations": {
                    "id": ORG_ID,
                    "name": "Bright Smile Dental",
                    "slug": "bright-smile-dental",
                    "plan_tier": "free",
                },
            }
        ]


@pytest.fixture
def supabase():
    fake = FakeSupabase()
    app.dependency_overrides[get_supabase] = lambda: fake
    yield fake
    app.dependency_overrides.clear()


@pytest_asyncio.fixture
async def client(supabase):
    transport = ASGITransport(app=app, raise_app_exceptions=False)
    async with AsyncClient(transport=transport, base_url="http://test") as http:
        yield http
