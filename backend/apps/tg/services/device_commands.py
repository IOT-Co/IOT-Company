"""
Device command (RPC) service.
Handles creating, dispatching, completing, and expiring DeviceCommand rows.
"""
from __future__ import annotations

import logging
from datetime import timedelta
from typing import TYPE_CHECKING

from django.utils import timezone

if TYPE_CHECKING:
    from apps.tg.models import Device, DeviceCommand, User

logger = logging.getLogger(__name__)


def issue_command(
    device,
    method: str,
    params: dict,
    issued_by,
    ttl_seconds: int = 300,
) -> "DeviceCommand":
    """
    Create a DeviceCommand row and attempt to push it to the device
    via its WebSocket group (if connected via Django Channels).
    Falls back gracefully if Channels is unavailable.
    """
    from apps.tg.models import DeviceCommand

    cmd = DeviceCommand.objects.create(
        device=device,
        issued_by=issued_by,
        method=method,
        params=params or {},
        status="pending",
        expires_at=timezone.now() + timedelta(seconds=ttl_seconds),
    )

    # Attempt WebSocket push (non-blocking)
    try:
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync

        layer = get_channel_layer()
        if layer:
            async_to_sync(layer.group_send)(
                f"device_commands_{device.pk}",
                {
                    "type": "command.dispatch",
                    "command": {
                        "id": cmd.pk,
                        "method": method,
                        "params": params or {},
                        "expires_at": cmd.expires_at.isoformat(),
                    },
                },
            )
            cmd.status = "sent"
            cmd.sent_at = timezone.now()
            cmd.save(update_fields=["status", "sent_at"])
    except Exception as exc:
        logger.debug("device_commands: ws push skipped for cmd=%s: %s", cmd.pk, exc)

    return cmd


def complete_command(command_id: int, result: dict, error: str = "") -> "DeviceCommand":
    """Mark a DeviceCommand as completed or failed."""
    from apps.tg.models import DeviceCommand

    cmd = DeviceCommand.objects.get(pk=command_id)
    cmd.status = "completed" if not error else "failed"
    cmd.result = result or {}
    cmd.error_message = error or ""
    cmd.completed_at = timezone.now()
    cmd.save(update_fields=["status", "result", "error_message", "completed_at"])
    return cmd


def expire_stale_commands() -> int:
    """
    Mark pending/sent DeviceCommand rows past their expires_at as timed_out.
    Called by a periodic Celery task.
    """
    from apps.tg.models import DeviceCommand

    now = timezone.now()
    updated = DeviceCommand.objects.filter(
        status__in=("pending", "sent"),
        expires_at__lt=now,
    ).update(status="timed_out")
    if updated:
        logger.info("expire_stale_commands: marked %s commands as timed_out", updated)
    return updated
