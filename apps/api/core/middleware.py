import logging

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from core.config import MAX_UPLOAD_BYTES
from core.errors import error_detail, file_too_large

logger = logging.getLogger(__name__)

UPLOAD_PATH = "/api/v1/documents"
MULTIPART_OVERHEAD_BYTES = 64 * 1024
MAX_UPLOAD_BODY_BYTES = MAX_UPLOAD_BYTES + MULTIPART_OVERHEAD_BYTES


class UnexpectedErrorMiddleware:
    """Turns unhandled errors into a generic 500.

    An `Exception` handler would run outside CORSMiddleware, so browsers couldn't read its response.
    """

    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        response_started = False

        async def tracked_send(message: Message) -> None:
            nonlocal response_started
            response_started = response_started or message["type"] == "http.response.start"
            await send(message)

        try:
            await self.app(scope, receive, tracked_send)
        except Exception:
            logger.exception("Unhandled error on %s %s", scope["method"], scope["path"])
            if response_started:
                raise
            response = JSONResponse({"detail": error_detail("server_error", "Something went wrong")}, status_code=500)
            await response(scope, receive, send)


class BodyTooLarge(Exception):
    pass


class UploadSizeLimitMiddleware:
    """Stops oversized uploads while they arrive.

    FastAPI reads the whole form before running any endpoint code, including auth.
    """

    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        is_upload = scope["type"] == "http" and scope["method"] == "POST" and scope["path"] == UPLOAD_PATH
        if not is_upload:
            return await self.app(scope, receive, send)

        content_length = dict(scope["headers"]).get(b"content-length", b"")
        if content_length.isdigit() and int(content_length) > MAX_UPLOAD_BODY_BYTES:
            return await self._reject(scope, receive, send)

        received = 0
        too_large = False

        async def limited_receive() -> Message:
            nonlocal received, too_large
            message = await receive()
            received += len(message.get("body", b""))
            if received > MAX_UPLOAD_BODY_BYTES:
                too_large = True
                raise BodyTooLarge
            return message

        async def guarded_send(message: Message) -> None:
            # FastAPI turns errors raised while parsing the body into a 400. Send the 413 below instead.
            if not too_large:
                await send(message)

        try:
            await self.app(scope, limited_receive, guarded_send)
        except BodyTooLarge:
            pass
        if too_large:
            await self._reject(scope, receive, send)

    @staticmethod
    async def _reject(scope: Scope, receive: Receive, send: Send) -> None:
        error = file_too_large()
        await JSONResponse({"detail": error.detail}, status_code=error.status_code)(scope, receive, send)
