"""Telemetry ingest: shared core plus optional device API-key gate.

``ingest_telemetry_core`` rejects ``draft`` and ``retired``, persists readings, health,
alerts, websockets, and AI. ``process_device_telemetry`` additionally requires
``api_key_hash`` unless ``skip_device_api_key_check=True`` (used for trusted paths only;
poll workers call ``ingest_telemetry_core`` directly after server-side checks).

After a valid payload, ``onboarding_state`` is set to ``active`` only when the prior
state is one of ``registered``, ``credentials_issued``, ``awaiting_first_data``,
``offline``, or ``active`` (see ``Device.onboarding_state`` help_text).
"""

from __future__ import annotations

from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response

from apps.tg.models import Device, TelemetryReading
from apps.tg.services.device_health import (
    compute_device_health,
    evaluate_device_health_alerts,
    sync_device_status_from_health,
)
from apps.tg.services.provisioning import log_provisioning_action
from apps.tg.services.telemetry_validate import validate_telemetry_measurements
from apps.tg.services.threshold_engine import evaluate_telemetry_for_alerts
from apps.tg.tasks import analyze_telemetry_ai_task
from apps.tg.ws import broadcast_alert, broadcast_telemetry


def ingest_telemetry_core(
    device: Device,
    validated_data: dict,
    raw_payload: dict,
    *,
    ingest_source: str,
) -> Response:
    """Persist normalized telemetry, health, alerts, WS, AI. No API-key checks."""
    if device.onboarding_state == "retired":
        return Response({"detail": "Device retired."}, status=status.HTTP_403_FORBIDDEN)
    if device.onboarding_state == "draft":
        return Response(
            {"detail": "Device is draft; register and issue credentials before ingest."},
            status=status.HTTP_403_FORBIDDEN,
        )

    ts = validated_data["timestamp"]
    measurements = validated_data.get("measurements") or {}
    battery = validated_data.get("battery")
    signal = validated_data.get("signal_strength")
    st = validated_data.get("status", "online")

    ok, verr = validate_telemetry_measurements(device, measurements)
    if not ok:
        return Response(verr, status=status.HTTP_400_BAD_REQUEST)

    first_packet = device.first_seen_at is None

    reading = TelemetryReading.objects.create(
        device=device,
        timestamp=ts,
        measurements=measurements,
        battery=battery,
        signal_strength=signal,
        raw_payload=raw_payload,
        ingest_source=ingest_source,
    )

    device.battery = battery if battery is not None else device.battery
    device.signal_strength = signal if signal is not None else device.signal_strength
    device.status = st or device.status
    device.last_seen = timezone.now()

    fields = {
        "battery",
        "signal_strength",
        "status",
        "last_seen",
        "updated_at",
    }
    if first_packet:
        device.first_seen_at = ts
        fields.add("first_seen_at")
    if not device.activated_at:
        device.activated_at = timezone.now()
        fields.add("activated_at")
    # Only promote to active from pre-operational states (not draft/retired).
    if device.onboarding_state in (
        "registered",
        "credentials_issued",
        "awaiting_first_data",
        "offline",
        "active",
    ):
        device.onboarding_state = "active"
        fields.add("onboarding_state")

    device.save(update_fields=list(fields))

    if first_packet:
        log_provisioning_action(
            device,
            "first_telemetry",
            None,
            {"reading_id": reading.id, "ingest_source": ingest_source},
        )

    health = compute_device_health(device)
    sync_device_status_from_health(device, health)
    evaluate_device_health_alerts(device)

    alerts = evaluate_telemetry_for_alerts(reading)
    try:
        analyze_telemetry_ai_task.delay(reading.id)
    except Exception:
        pass  # AI analysis is best-effort; broker unavailability must not block device readings
    payload = {
        "type": "telemetry",
        "reading_id": reading.id,
        "device_id": device.id,
        "project_id": device.project_id,
        "timestamp": reading.timestamp.isoformat(),
        "measurements": measurements,
        "battery": battery,
        "signal_strength": signal,
        # Spec-style envelope for clients expecting ``device.update``:
        "device_update": {
            "type": "device.update",
            "data": {
                "device_id": device.id,
                "project_id": device.project_id,
                "timestamp": reading.timestamp.isoformat(),
                "measurements": measurements,
                "battery": battery,
                "signal_strength": signal,
            },
        },
    }
    broadcast_telemetry(device.project_id, device.id, payload)

    for a in alerts:
        broadcast_alert(
            device.project.company_id,
            {
                "type": "alert",
                "id": a.id,
                "severity": a.severity,
                "title": a.title,
                "device_id": device.id,
                "project_id": device.project_id,
            },
        )

    return Response(
        {"id": reading.id, "alerts_created": len(alerts)},
        status=status.HTTP_201_CREATED,
    )


def process_device_telemetry(
    request,
    device: Device,
    validated_data: dict,
    raw_payload: dict,
    *,
    ingest_source: str,
    skip_device_api_key_check: bool = False,
):
    """
    HTTP and trusted-worker entry: optional device API key requirement for push-style flows.
    Poll/bridge workers call ``ingest_telemetry_core`` directly after their own checks.
    """
    if not skip_device_api_key_check:
        if not device.api_key_hash:
            return Response(
                {"detail": "Device has no API key; issue credentials before ingest."},
                status=status.HTTP_403_FORBIDDEN,
            )
    return ingest_telemetry_core(device, validated_data, raw_payload, ingest_source=ingest_source)
