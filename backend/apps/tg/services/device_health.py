"""
Compute operational device health from last_seen, battery, and signal strength.
"""
from __future__ import annotations

from datetime import timedelta
from typing import TYPE_CHECKING, Any

from django.conf import settings
from django.utils import timezone

if TYPE_CHECKING:
    from apps.tg.models import Device


def _stale_minutes() -> int:
    return int(getattr(settings, "DEVICE_HEALTH_STALE_MINUTES", 45))


def _battery_warn() -> int:
    return int(getattr(settings, "DEVICE_HEALTH_BATTERY_WARNING", 20))


def _battery_crit() -> int:
    return int(getattr(settings, "DEVICE_HEALTH_BATTERY_CRITICAL", 10))


def _signal_warn() -> int:
    return int(getattr(settings, "DEVICE_HEALTH_SIGNAL_WARNING", -85))


def _offline_after_minutes() -> int:
    return int(getattr(settings, "DEVICE_HEALTH_OFFLINE_AFTER_MINUTES", 90))


def _poll_health_block(device: Device) -> dict[str, Any] | None:
    if getattr(device, "connection_mode", None) != "poll":
        return None
    meta = device.metadata if isinstance(device.metadata, dict) else {}
    p = meta.get("poll")
    if not isinstance(p, dict):
        return None
    return {
        "last_error": p.get("last_error"),
        "consecutive_failures": int(p.get("consecutive_failures") or 0),
        "last_poll_attempt_at": p.get("last_poll_attempt_at"),
        "last_success_at": p.get("last_success_at"),
    }


def compute_device_health(device: Device) -> dict[str, Any]:
    """
    Returns { state, reasons, last_seen, battery, signal_strength, stale_minutes, poll? }.
    state in: healthy | warning | critical | offline
    """
    now = timezone.now()
    stale_after = timedelta(minutes=_stale_minutes())
    offline_after = timedelta(minutes=_offline_after_minutes())
    reasons: list[str] = []
    last_seen = device.last_seen

    if last_seen is None:
        out = {
            "state": "offline",
            "reasons": ["No telemetry received yet."],
            "last_seen": None,
            "battery": device.battery,
            "signal_strength": device.signal_strength,
            "stale_minutes": None,
        }
        pb = _poll_health_block(device)
        if pb:
            out["poll"] = pb
        return out

    age = now - last_seen
    if age > offline_after:
        reasons.append(f"No communication for {int(age.total_seconds() // 60)} minutes.")
        out = {
            "state": "offline",
            "reasons": reasons,
            "last_seen": last_seen.isoformat(),
            "battery": device.battery,
            "signal_strength": device.signal_strength,
            "stale_minutes": int(age.total_seconds() // 60),
        }
        pb = _poll_health_block(device)
        if pb:
            out["poll"] = pb
        return out

    if age > stale_after:
        reasons.append("Telemetry delayed beyond expected window.")
        state = "warning"
    else:
        state = "healthy"

    bat = device.battery
    if bat is not None:
        if bat <= _battery_crit():
            reasons.append(f"Battery critically low ({bat}%).")
            state = "critical"
        elif bat <= _battery_warn() and state != "critical":
            reasons.append(f"Battery low ({bat}%).")
            state = "warning" if state == "healthy" else state

    sig = device.signal_strength
    if sig is not None and sig < _signal_warn() and state != "critical":
        reasons.append(f"RF signal weak ({sig} dBm).")
        state = "warning" if state == "healthy" else state

    if not reasons and state == "healthy":
        reasons.append("Within expected connectivity and power envelope.")

    pb = _poll_health_block(device)
    if pb and pb.get("consecutive_failures", 0) > 0:
        reasons.append(
            f"Last {pb['consecutive_failures']} poll attempt(s) failed"
            + (f" ({pb.get('last_error')})" if pb.get("last_error") else "")
            + "."
        )
        if state == "healthy":
            state = "warning"

    out = {
        "state": state,
        "reasons": reasons,
        "last_seen": last_seen.isoformat(),
        "battery": bat,
        "signal_strength": sig,
        "stale_minutes": int(age.total_seconds() // 60),
    }
    if pb:
        out["poll"] = pb
    return out


def sync_device_status_from_health(device: Device, health: dict[str, Any]) -> None:
    """Align Device.status string with health for dashboards (best-effort)."""
    state = health.get("state")
    if state == "offline":
        target = "offline"
    elif state == "critical":
        target = "error"
    elif state == "warning":
        target = "degraded"
    else:
        target = "online"
    if device.status != target:
        device.status = target
        device.save(update_fields=["status", "updated_at"])


def evaluate_device_health_alerts(device: Device) -> None:
    """Raise or skip device_health alerts based on compute_device_health (deduped)."""
    from apps.tg.services.smart_alert_engine import create_device_health_alert

    h = compute_device_health(device)
    state = h["state"]
    if state == "healthy":
        return

    key_base = f"health:{device.id}:{state}"
    if state == "offline":
        create_device_health_alert(
            device,
            title="Device offline or not reporting",
            message="; ".join(h["reasons"]),
            severity="critical",
            dedupe_key=f"{key_base}:offline",
        )
    elif state == "critical":
        create_device_health_alert(
            device,
            title="Device health critical",
            message="; ".join(h["reasons"]),
            severity="critical",
            dedupe_key=f"{key_base}:critical",
        )
    elif state == "warning":
        create_device_health_alert(
            device,
            title="Device health warning",
            message="; ".join(h["reasons"]),
            severity="warning",
            dedupe_key=f"{key_base}:warning",
        )
