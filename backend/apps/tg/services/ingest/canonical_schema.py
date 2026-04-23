"""Helpers for canonical ingest envelope (pre-IngestSerializer)."""

from __future__ import annotations

from typing import Any


def coerce_float(val: Any) -> float | None:
    if isinstance(val, bool):
        return None
    if isinstance(val, (int, float)):
        return float(val)
    if isinstance(val, str):
        try:
            return float(val)
        except ValueError:
            return None
    return None


def coerce_int_optional(val: Any) -> int | None:
    if val is None:
        return None
    if isinstance(val, bool):
        return int(val)
    if isinstance(val, int):
        return val
    if isinstance(val, float):
        return int(round(val))
    if isinstance(val, str):
        try:
            return int(float(val))
        except ValueError:
            return None
    return None


def merge_measurement_dict(
    base: dict[str, Any] | None, extra: dict[str, float]
) -> dict[str, float]:
    out: dict[str, float] = {}
    if isinstance(base, dict):
        for k, v in base.items():
            if isinstance(k, str):
                f = coerce_float(v)
                if f is not None:
                    out[k] = f
    out.update(extra)
    return out
