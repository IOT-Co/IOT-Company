"""Company-scoped activity feed: append-only AuditLog rows for API and provisioning events."""

from __future__ import annotations

from typing import Any

from django.contrib.auth import get_user_model


def write_audit_log(
    *,
    user,
    action: str,
    entity_type: str = "",
    entity_id: str = "",
    metadata: dict[str, Any] | None = None,
) -> None:
    """Persist an audit row. User may be None for system-style events."""
    from apps.tg.models import AuditLog

    actor = None
    if user is not None and getattr(user, "is_authenticated", False):
        User = get_user_model()
        if isinstance(user, User):
            actor = user
    AuditLog.objects.create(
        user=actor,
        action=action[:64],
        entity_type=(entity_type or "")[:64],
        entity_id=(entity_id or "")[:64],
        metadata=metadata if isinstance(metadata, dict) else {},
    )
