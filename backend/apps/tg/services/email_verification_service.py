"""
Email address verification: send a token on signup, confirm via link.
"""
from __future__ import annotations

import logging
import secrets
from datetime import timedelta

from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)


def send_verification_email(user) -> None:
    """
    Create an EmailVerificationToken and send the confirmation email.
    Call after creating a new user.
    """
    from apps.tg.models import EmailVerificationToken
    from apps.tg.services.email_service import send_email

    # Invalidate any existing unused tokens
    EmailVerificationToken.objects.filter(user=user, verified=False).update(verified=True)

    token_str = secrets.token_urlsafe(32)
    expires_at = timezone.now() + timedelta(hours=24)
    EmailVerificationToken.objects.create(
        user=user,
        token=token_str,
        expires_at=expires_at,
    )

    base_url = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:3000")
    verify_url = f"{base_url}/verify-email?token={token_str}"

    subject = "Verify your TESTOGAUGE email address"
    body = (
        f"Hi {user.first_name or user.email},\n\n"
        f"Thank you for creating a TESTOGAUGE account. "
        f"Please verify your email address by clicking the link below "
        f"(valid for 24 hours):\n\n"
        f"{verify_url}\n\n"
        f"If you did not sign up for TESTOGAUGE, you can safely ignore this email.\n\n"
        f"— The TESTOGAUGE team"
    )
    send_email(to=user.email, subject=subject, text_body=body)
    logger.info("email_verification_sent user_id=%s email=%s", user.pk, user.email)


def confirm_email_verification(token_str: str) -> tuple:
    """
    Validate the token and mark the user's email as verified.
    Returns (user, error_str). error_str is None on success.
    """
    from apps.tg.models import EmailVerificationToken

    try:
        record = EmailVerificationToken.objects.select_related("user").get(
            token=token_str
        )
    except EmailVerificationToken.DoesNotExist:
        return None, "Invalid or expired verification link."

    if not record.is_valid:
        return None, "This verification link has expired or has already been used."

    user = record.user
    user.email_verified = True
    user.save(update_fields=["email_verified"])
    record.verified = True
    record.save(update_fields=["verified"])

    logger.info("email_verified user_id=%s email=%s", user.pk, user.email)
    return user, None
