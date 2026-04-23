"""
Thin wrapper around Django's email backend.
All outgoing email in the platform goes through here.
"""
import logging

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


def send_email(
    to: str | list[str],
    subject: str,
    text_body: str,
    html_body: str | None = None,
    from_email: str | None = None,
) -> bool:
    """Send a plain-text (and optionally HTML) email. Returns True on success."""
    recipients = [to] if isinstance(to, str) else list(to)
    sender = from_email or getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@testogauge.com")
    try:
        send_mail(
            subject=subject,
            message=text_body,
            from_email=sender,
            recipient_list=recipients,
            html_message=html_body,
            fail_silently=False,
        )
        logger.info("email_sent subject=%r to=%r", subject, recipients)
        return True
    except Exception as exc:
        logger.error("email_send_failed subject=%r to=%r error=%s", subject, recipients, exc)
        return False
