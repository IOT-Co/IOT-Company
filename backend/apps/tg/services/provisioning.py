"""Device provisioning helpers: audit log, sample payloads, connection docs."""

from __future__ import annotations

import json
from typing import Any, FrozenSet

from django.utils import timezone

# Documented DeviceProvisioningLog.action values (for admin filters and integrations)
KNOWN_PROVISIONING_ACTIONS: FrozenSet[str] = frozenset(
    {
        "device_created",
        "project_reassigned",
        "asset_reassigned",
        "key_generated",
        "key_rotated",
        "credentials_acknowledged",
        "onboarding_state_changed",
        "first_telemetry",
        "retired",
    }
)



def log_provisioning_action(
    device,
    action: str,
    user=None,
    details: dict[str, Any] | None = None,
) -> None:
    from apps.tg.models import DeviceProvisioningLog

    DeviceProvisioningLog.objects.create(
        device=device,
        action=action,
        performed_by=user if user and getattr(user, "is_authenticated", False) else None,
        details=details or {},
    )
    from apps.tg.services.audit_log import write_audit_log

    meta: dict[str, Any] = {
        "project_id": device.project_id,
        "device_id": device.pk,
        "serial_number": device.serial_number,
        "provisioning_action": action,
    }
    if details:
        meta["details"] = details
    write_audit_log(
        user=user,
        action=f"device.{action}"[:64],
        entity_type="device",
        entity_id=str(device.pk),
        metadata=meta,
    )


def sample_measurements_for_device(device) -> dict[str, float]:
    """Build a minimal numeric measurements dict from effective schema (for docs / test ingest)."""
    from apps.tg.services.device_type_effective import effective_measurement_schema

    ms = effective_measurement_schema(device)
    measurements = ms.get("measurements") if isinstance(ms, dict) else None
    if not isinstance(measurements, list):
        return {"value": 0.0}
    out: dict[str, float] = {}
    for m in measurements:
        if not isinstance(m, dict):
            continue
        key = m.get("key")
        if not key or not isinstance(key, str):
            continue
        dv = m.get("default_value")
        if isinstance(dv, (int, float)):
            out[key] = float(dv)
        else:
            out[key] = 0.0
        if len(out) >= 8:
            break
    return out or {"value": 0.0}


def _ingest_url_for_connection_instructions(request) -> str:
    from apps.tg.services.platform_integration_settings import (
        get_platform_integration_settings,
    )

    base = (get_platform_integration_settings().public_api_base_url or "").strip()
    if base:
        return base.rstrip("/") + "/api/iot/ingest/"
    return request.build_absolute_uri("/api/iot/ingest/")


def build_connection_instructions(request, device) -> dict[str, Any]:
    """Structured connection guide (never includes a real API key)."""
    ingest_url = _ingest_url_for_connection_instructions(request)
    sample = sample_measurements_for_device(device)
    ts = timezone.now()
    payload = {
        "device_serial": device.serial_number,
        "timestamp": ts.isoformat().replace("+00:00", "Z"),
        "measurements": sample,
        "battery": 87,
        "signal_strength": -71,
        "status": "online",
    }
    curl = (
        f'curl -X POST "{ingest_url}" \\\n'
        '  -H "Content-Type: application/json" \\\n'
        '  -H "X-Device-Key: <YOUR_DEVICE_API_KEY>" \\\n'
        f"  -d '{json.dumps(payload)}'"
    )
    return {
        "ingest_url": ingest_url,
        "method": "POST",
        "headers": {
            "Content-Type": "application/json",
            "X-Device-Key": "<YOUR_DEVICE_API_KEY>",
        },
        "sample_payload": payload,
        "curl_example": curl,
        "onboarding_state": device.onboarding_state,
        "device_serial": device.serial_number,
        "display_name": device.display_name or "",
        "waiting_for_first_telemetry": device.onboarding_state
        in ("credentials_issued", "awaiting_first_data", "registered"),
    }
