"""
Email notifications for new alerts based on user notification_preferences.
"""
from __future__ import annotations

import logging

logger = logging.getLogger(__name__)


def notify_alert_by_email(alert_id: int) -> None:
    """
    Look up the alert and email all company users who have email_alerts enabled.
    If critical_only_email is True, only send for critical severity.
    Called async from Celery (send_alert_email_task).
    """
    from apps.tg.models import Alert, User
    from apps.tg.services.email_service import send_email

    try:
        alert = Alert.objects.select_related(
            "company", "device", "project", "asset"
        ).get(pk=alert_id)
    except Alert.DoesNotExist:
        logger.warning("notify_alert_by_email: alert_id=%s not found", alert_id)
        return

    recipients = User.objects.filter(
        company=alert.company,
        notification_preferences__email_alerts=True,
    )

    device_label = (
        alert.device.display_name or alert.device.serial_number
        if alert.device_id
        else "Unknown device"
    )
    project_label = alert.project.name if alert.project_id else "—"
    subject = f"[{alert.severity.upper()}] Alert: {alert.title}"
    body_template = (
        "TESTOGAUGE Alert Notification\n"
        "==============================\n\n"
        f"Severity: {alert.severity.upper()}\n"
        f"Title:    {alert.title}\n"
        f"Device:   {device_label}\n"
        f"Project:  {project_label}\n"
        f"Key:      {alert.measurement_key or '—'}\n"
        f"Value:    {alert.actual_value} (threshold {alert.threshold_value})\n"
        f"Time:     {alert.created_at.strftime('%Y-%m-%d %H:%M UTC')}\n\n"
        f"{alert.message or ''}\n\n"
        "---\nLog in to TESTOGAUGE to acknowledge or resolve this alert."
    )

    sent = 0
    for user in recipients:
        prefs = user.notification_preferences or {}
        if prefs.get("critical_only_email") and alert.severity != "critical":
            continue
        if send_email(to=user.email, subject=subject, text_body=body_template):
            sent += 1

    logger.info(
        "notify_alert_by_email alert_id=%s severity=%s sent_to=%s",
        alert_id, alert.severity, sent,
    )
