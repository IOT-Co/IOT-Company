"""
User invitation flow: create invite token, send email, accept invite.
"""
from __future__ import annotations

import logging
import secrets
from datetime import timedelta

from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)


def create_invitation(company, invited_by, email: str, role: str = "engineer"):
    """Create an InvitationToken and send the invite email. Returns the token instance."""
    from apps.tg.models import InvitationToken
    from apps.tg.services.email_service import send_email

    email = email.lower().strip()

    # Invalidate existing pending invitations for same email+company
    InvitationToken.objects.filter(
        company=company, email=email, accepted_at__isnull=True
    ).delete()

    token_str = secrets.token_urlsafe(32)
    expires_at = timezone.now() + timedelta(days=7)
    invite = InvitationToken.objects.create(
        company=company,
        invited_by=invited_by,
        email=email,
        role=role,
        token=token_str,
        expires_at=expires_at,
    )

    base_url = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:3000")
    accept_url = f"{base_url}/accept-invite?token={token_str}"

    subject = f"You're invited to join {company.name} on TESTOGAUGE"
    body = (
        f"Hi,\n\n"
        f"{invited_by.email} has invited you to join {company.name} on TESTOGAUGE "
        f"as a {role}.\n\n"
        f"Accept your invitation here:\n{accept_url}\n\n"
        f"This link expires in 7 days.\n\n"
        f"— The TESTOGAUGE team"
    )
    send_email(to=email, subject=subject, text_body=body)
    logger.info("invitation_created company_id=%s email=%s", company.id, email)
    return invite


def accept_invitation(token_str: str, password: str, first_name: str = "", last_name: str = ""):
    """Validate the token and create the user. Returns (user, error_str)."""
    from django.contrib.auth.password_validation import validate_password
    from django.core.exceptions import ValidationError as DjangoValidationError

    from apps.tg.models import InvitationToken, User

    try:
        invite = InvitationToken.objects.select_related("company").get(token=token_str)
    except InvitationToken.DoesNotExist:
        return None, "Invalid or expired invitation link."

    if not invite.is_pending:
        return None, "This invitation has already been accepted or has expired."

    # Validate password
    try:
        validate_password(password)
    except DjangoValidationError as e:
        return None, " ".join(e.messages)

    # Check if account already exists
    if User.objects.filter(email__iexact=invite.email).exists():
        return None, "An account with this email already exists. Please sign in."

    user = User.objects.create_user(
        email=invite.email,
        password=password,
        first_name=first_name[:150],
        last_name=last_name[:150],
        company=invite.company,
        role=invite.role,
    )
    invite.accepted_at = timezone.now()
    invite.save(update_fields=["accepted_at"])

    logger.info("invitation_accepted email=%s company_id=%s", user.email, invite.company_id)
    return user, None
