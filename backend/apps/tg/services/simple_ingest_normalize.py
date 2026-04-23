"""
Normalize simplified ingest JSON for ``POST /api/ingest/`` (alias of iot ingest).

Supports:
- ``device_id`` as alias for ``device_serial`` (string or integer string).
- Flat numeric fields folded into ``measurements`` when ``measurements`` is absent or empty.
- Default ``timestamp`` to current time (UTC) when omitted.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

# Keys that stay at top level for the ingest pipeline / IngestSerializer.
_TOP_LEVEL_RESERVED = frozenset(
    {
        "device_serial",
        "serial",
        "device_id",
        "timestamp",
        "measurements",
        "battery",
        "signal_strength",
        "status",
        "_ingest_meta",
    }
)


def _coerce_measurement_value(val: Any) -> float | None:
    if isinstance(val, bool):
        return None
    if isinstance(val, (int, float)):
        return float(val)
    if isinstance(val, str):
        try:
            return float(val.strip())
        except (TypeError, ValueError):
            return None
    return None


def normalize_simple_ingest_body(data: dict[str, Any]) -> dict[str, Any]:
    """
    Return a new dict suitable for ``_iot_ingest_impl`` (merged with existing rules).
    """
    out = dict(data)

    ds = out.get("device_serial")
    serial_ok = isinstance(ds, str) and bool(ds.strip())
    if not serial_ok:
        did = out.get("device_id")
        if did is not None:
            out["device_serial"] = str(did).strip()

    if not out.get("timestamp"):
        out["timestamp"] = datetime.now(timezone.utc)

    measurements = out.get("measurements")
    if not isinstance(measurements, dict) or len(measurements) == 0:
        folded: dict[str, float] = {}
        if isinstance(measurements, dict):
            for k, v in measurements.items():
                f = _coerce_measurement_value(v)
                if f is not None:
                    folded[str(k)] = f
        for key, val in list(out.items()):
            if key in _TOP_LEVEL_RESERVED:
                continue
            f = _coerce_measurement_value(val)
            if f is not None:
                folded[str(key)] = f
                del out[key]
        out["measurements"] = folded

    return out
