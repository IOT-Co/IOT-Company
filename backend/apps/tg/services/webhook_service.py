"""
Outgoing webhook delivery for platform events (alert.created, alert.resolved, etc.).
"""
from __future__ import annotations

import hashlib
import hmac
import json
import logging
from urllib import request as urllib_request
from urllib.error import URLError

logger = logging.getLogger(__name__)


def _build_signature(body_bytes: bytes, secret: str) -> str:
    sig = hmac.new(secret.encode(), body_bytes, hashlib.sha256).hexdigest()
    return f"sha256={sig}"


def deliver_webhook(webhook_id: int, event_type: str, payload: dict, attempt: int = 1) -> bool:
    """Deliver a single webhook; logs result in WebhookDelivery. Returns True on success."""
    from apps.tg.models import OutgoingWebhook, WebhookDelivery

    try:
        hook = OutgoingWebhook.objects.get(pk=webhook_id, is_active=True)
    except OutgoingWebhook.DoesNotExist:
        logger.warning("deliver_webhook: webhook_id=%s not found or inactive", webhook_id)
        return False

    body_bytes = json.dumps(payload, default=str).encode()
    headers = {
        "Content-Type": "application/json",
        "User-Agent": "TESTOGAUGE-Webhook/1.0",
        "X-Testogauge-Event": event_type,
    }
    if hook.secret:
        headers["X-Testogauge-Signature"] = _build_signature(body_bytes, hook.secret)

    status_code = None
    response_body = ""
    success = False
    try:
        req = urllib_request.Request(
            hook.url,
            data=body_bytes,
            headers=headers,
            method="POST",
        )
        with urllib_request.urlopen(req, timeout=10) as resp:
            status_code = resp.status
            response_body = resp.read(1024).decode("utf-8", errors="replace")
            success = 200 <= status_code < 300
    except URLError as exc:
        response_body = str(exc)
        logger.warning("deliver_webhook webhook_id=%s error=%s", webhook_id, exc)
    except Exception as exc:
        response_body = str(exc)
        logger.exception("deliver_webhook unexpected error webhook_id=%s", webhook_id)

    WebhookDelivery.objects.create(
        webhook=hook,
        event_type=event_type,
        payload=payload,
        status_code=status_code,
        response_body=response_body[:2000],
        success=success,
        attempt=attempt,
    )
    return success


def fire_alert_webhooks(alert) -> None:
    """Enqueue webhook delivery tasks for all active company webhooks matching the event."""
    from apps.tg.models import OutgoingWebhook

    hooks = OutgoingWebhook.objects.filter(company=alert.company, is_active=True)
    if not hooks.exists():
        return

    payload = {
        "event": "alert.created",
        "alert": {
            "id": alert.pk,
            "severity": alert.severity,
            "title": alert.title,
            "measurement_key": alert.measurement_key,
            "actual_value": alert.actual_value,
            "threshold_value": alert.threshold_value,
            "status": alert.status,
            "created_at": alert.created_at.isoformat() if alert.created_at else None,
            "project_id": alert.project_id,
            "device_id": alert.device_id,
        },
    }

    for hook in hooks:
        event_types = hook.event_types or []
        if event_types and "alert.created" not in event_types:
            continue
        try:
            from apps.tg.tasks import deliver_alert_webhook_task
            deliver_alert_webhook_task.delay(hook.pk, "alert.created", payload)
        except Exception as exc:
            logger.error("fire_alert_webhooks task enqueue failed hook_id=%s: %s", hook.pk, exc)
