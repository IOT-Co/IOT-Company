"""
Dispatch alerts to company-configured NotificationChannel rows.
Supports Slack (Block Kit), MS Teams (Adaptive Card), and delegates
email/SMS to the existing alert_notifications module.
"""
from __future__ import annotations

import logging
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from apps.tg.models import Alert

logger = logging.getLogger(__name__)

_SEVERITY_ORDER = {"info": 0, "warning": 1, "critical": 2}


def _severity_gte(alert_severity: str, min_severity: str) -> bool:
    return _SEVERITY_ORDER.get(alert_severity, 0) >= _SEVERITY_ORDER.get(min_severity, 0)


def _build_slack_payload(alert) -> dict:
    color_map = {"info": "#36a64f", "warning": "#ffa500", "critical": "#d00000"}
    color = color_map.get(alert.severity, "#888888")
    device_label = (
        alert.device.display_name or alert.device.serial_number
        if alert.device_id
        else "—"
    )
    project_label = alert.project.name if alert.project_id else "—"
    return {
        "attachments": [
            {
                "color": color,
                "blocks": [
                    {
                        "type": "section",
                        "text": {
                            "type": "mrkdwn",
                            "text": f"*[{alert.severity.upper()}] {alert.title}*",
                        },
                    },
                    {
                        "type": "section",
                        "fields": [
                            {"type": "mrkdwn", "text": f"*Device:*\n{device_label}"},
                            {"type": "mrkdwn", "text": f"*Project:*\n{project_label}"},
                            {"type": "mrkdwn", "text": f"*Key:*\n{alert.measurement_key or '—'}"},
                            {
                                "type": "mrkdwn",
                                "text": f"*Value:*\n{alert.actual_value} (threshold {alert.threshold_value})",
                            },
                        ],
                    },
                ],
            }
        ]
    }


def _build_teams_payload(alert) -> dict:
    device_label = (
        alert.device.display_name or alert.device.serial_number
        if alert.device_id
        else "—"
    )
    color_map = {"info": "Good", "warning": "Warning", "critical": "Attention"}
    theme = color_map.get(alert.severity, "default")
    return {
        "@type": "MessageCard",
        "@context": "https://schema.org/extensions",
        "themeColor": {"Good": "00b300", "Warning": "ffa500", "Attention": "d00000"}.get(theme, "888888"),
        "summary": alert.title,
        "sections": [
            {
                "activityTitle": f"**[{alert.severity.upper()}] {alert.title}**",
                "facts": [
                    {"name": "Device", "value": device_label},
                    {"name": "Project", "value": alert.project.name if alert.project_id else "—"},
                    {"name": "Key", "value": alert.measurement_key or "—"},
                    {"name": "Value", "value": str(alert.actual_value)},
                    {"name": "Threshold", "value": str(alert.threshold_value)},
                ],
            }
        ],
    }


def _post_webhook(url: str, payload: dict) -> None:
    import requests

    try:
        resp = requests.post(url, json=payload, timeout=10)
        resp.raise_for_status()
    except Exception as exc:
        logger.warning("notification_channel webhook failed url=%s error=%s", url[:80], exc)


def fire_alert_to_channels(alert) -> None:
    """
    Dispatch *alert* to all active NotificationChannel rows for alert.company.
    Filters by min_severity and source_types if configured in channel.filters.
    Safe to call inside the ingest pipeline — exceptions are caught per-channel.
    """
    from apps.tg.models import NotificationChannel, SmartAlertMetadata

    channels = NotificationChannel.objects.filter(
        company_id=alert.company_id,
        is_active=True,
    )
    if not channels.exists():
        return

    # Determine source_type from SmartAlertMetadata if present
    source_type = None
    try:
        source_type = alert.smart_metadata.source_type
    except (SmartAlertMetadata.DoesNotExist, AttributeError):
        source_type = "threshold"

    for ch in channels:
        filters = ch.filters or {}
        min_sev = filters.get("min_severity", "info")
        allowed_sources = filters.get("source_types")

        if not _severity_gte(alert.severity, min_sev):
            continue
        if allowed_sources and source_type not in allowed_sources:
            continue

        try:
            if ch.channel_type == "slack" and ch.webhook_url:
                _post_webhook(ch.webhook_url, _build_slack_payload(alert))

            elif ch.channel_type == "msteams" and ch.webhook_url:
                _post_webhook(ch.webhook_url, _build_teams_payload(alert))

            elif ch.channel_type == "email":
                from apps.tg.services.alert_notifications import notify_alert_by_email
                notify_alert_by_email(alert.pk)

            elif ch.channel_type == "sms":
                # Delegate to existing SMS path when implemented
                logger.debug("notification_channel sms ch=%s — SMS not yet wired", ch.pk)

        except Exception as exc:
            logger.error(
                "notification_channel dispatch error ch=%s type=%s error=%s",
                ch.pk,
                ch.channel_type,
                exc,
            )
