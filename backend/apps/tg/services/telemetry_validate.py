"""
Optional validation of ingest payloads against DeviceType.measurement_schema.
"""
from __future__ import annotations

import logging
from typing import Any

from apps.tg.models import Device

from .device_type_effective import (
    allowed_measurement_keys,
    effective_measurement_schema,
    ingest_validation_mode,
)

logger = logging.getLogger(__name__)


def validate_telemetry_measurements(
    device: Device, measurements: dict[str, Any] | None
) -> tuple[bool, dict[str, Any] | None]:
    """
    Returns (ok, error_body). error_body is JSON-serializable for 400 responses.
    """
    ms = effective_measurement_schema(device)
    mode = ingest_validation_mode(ms)
    if mode == "off":
        return True, None

    mlist = ms.get("measurements") or []
    allowed = allowed_measurement_keys(ms)
    incoming = set((measurements or {}).keys())
    required = {m["key"] for m in mlist if m.get("required_for_ingest")}

    missing = required - incoming
    if missing:
        msg = {"detail": "Missing required measurement keys.", "missing": sorted(missing)}
        if mode == "strict":
            return False, msg
        logger.warning("Ingest missing keys %s device=%s", missing, device.id)

    if not allowed:
        return True, None

    unknown = incoming - allowed
    if unknown:
        msg = {"detail": "Unknown measurement keys for this device type.", "unknown": sorted(unknown)}
        if mode == "strict":
            return False, msg
        logger.warning("Ingest unknown keys %s device=%s", unknown, device.id)

    return True, None
