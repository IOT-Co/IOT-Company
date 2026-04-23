"""
Password reset via email: request a token, confirm the reset.
"""
from __future__ import annotations

import logging
import secrets
from datetime import timedelta

from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)


def request_password_reset(email: str) -> None:
    """
    Send a password reset email. Silently succeeds even if email is not found
    (prevents user enumeration).
    """
    from apps.tg.models import PasswordResetToken, User
    from apps.tg.services.email_service import send_email

    email = email.lower().strip()
    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        # Silently return — don't reveal whether the account exists
        return

    # Invalidate old tokens
    PasswordResetToken.objects.filter(user=user, used=False).update(used=True)

    token_str = secrets.token_urlsafe(32)
    expires_at = timezone.now() + timedelta(hours=1)
    PasswordResetToken.objects.create(
        user=user,
        token=token_str,
        expires_at=expires_at,
    )

    base_url = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:3000")
    reset_url = f"{base_url}/reset-password?token={token_str}"

    subject = "Reset your TESTOGAUGE password"
    body = (
        f"Hi {user.first_name or user.email},\n\n"
        f"We received a request to reset the password for your TESTOGAUGE account.\n\n"
        f"Click the link below to reset your password (valid for 1 hour):\n"
        f"{reset_url}\n\n"
        f"If you did not request this, you can safely ignore this email.\n\n"
        f"— The TESTOGAUGE team"
    )
    send_email(to=email, subject=subject, text_body=body)
    logger.info("password_reset_requested email=%s", email)


def confirm_password_reset(token_str: str, new_password: str) -> tuple:
    """Validate token and set new password. Returns (user, error_str)."""
    from django.contrib.auth.password_validation import validate_password
    from django.core.exceptions import ValidationError as DjangoValidationError

    from apps.tg.models import PasswordResetToken

    try:
        reset = PasswordResetToken.objects.select_related("user").get(token=token_str)
    except PasswordResetToken.DoesNotExist:
        return None, "Invalid or expired reset link."

    if not reset.is_valid:
        return None, "This reset link has expired or has already been used."

    try:
        validate_password(new_password, user=reset.user)
    except DjangoValidationError as e:
        return None, " ".join(e.messages)

    user = reset.user
    user.set_password(new_password)
    user.save(update_fields=["password"])
    reset.used = True
    reset.save(update_fields=["used"])

    logger.info("password_reset_confirmed user_id=%s", user.pk)
    return user, None
