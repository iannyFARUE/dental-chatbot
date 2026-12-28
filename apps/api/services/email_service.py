from html import escape

import resend

from core.config import settings

resend.api_key = settings.resend_api_key


def send_invite_email(to: str, org_name: str, token: str) -> None:
    link = f"{settings.web_url}/auth/accept-invite?token={token}"
    resend.Emails.send(
        {
            "from": settings.email_from,
            "to": [to],
            "subject": f"You've been invited to join {' '.join(org_name.split())}",
            "html": (
                f"<p>You've been invited to join <strong>{escape(org_name)}</strong>.</p>"
                f'<p><a href="{link}">Accept the invite</a></p>'
                "<p>This link expires in 48 hours.</p>"
            ),
        }
    )
