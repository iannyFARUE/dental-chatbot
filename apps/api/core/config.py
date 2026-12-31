from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

MAX_UPLOAD_BYTES = 10 * 1024 * 1024


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str
    supabase_service_role_key: str
    resend_api_key: str
    upload_pass_secret: str = Field(min_length=32)
    email_from: str = "ChatClinic <onboarding@resend.dev>"
    web_url: str = "http://localhost:3000"
    app_env: str = "development"


settings = Settings()
