from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from core.middleware import UnexpectedErrorMiddleware, UploadSizeLimitMiddleware
from routers import auth, chatbots, documents

app = FastAPI(title="Dental Chatbot API", version="0.1.0")

# The last one added is the outermost. CORS stays last, so browsers can read every error response.
app.add_middleware(UploadSizeLimitMiddleware)
app.add_middleware(UnexpectedErrorMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.web_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(chatbots.router, prefix="/api/v1/chatbots", tags=["chatbots"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["documents"])
