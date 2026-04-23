"""
Config-driven measurement focus per device type slug (aligns with frontend DEVICE_TYPE_CONFIG).

Backend owns detection logic; slugs match DeviceType.slug from seed/API.
Phase 2: load overrides from DB or YAML; for now this module is the source of truth.
"""
from __future__ import annotations

from typing import Any

# Primary keys used for anomaly / forecast (order = priority)
MEASUREMENT_KEYS_BY_SLUG: dict[str, list[str]] = {
    "piezometer": ["pressure", "temperature"],
    "inclinometer": ["displacement", "angle"],
    "tiltmeter": ["tilt_x", "tilt_y"],
    "strain_gauge": ["strain"],
    "crack_meter": ["crack_width"],
    "data_logger": ["channel_a"],
}

# Default forecast horizons per slug (hours approximate; engine maps to labels)
FORECAST_HORIZONS_BY_SLUG: dict[str, list[str]] = {
    "piezometer": ["24h", "7d"],
    "inclinometer": ["24h", "7d", "30d"],
    "tiltmeter": ["24h", "7d"],
    "strain_gauge": ["7d", "30d"],
    "crack_meter": ["7d", "30d"],
    "data_logger": ["24h"],
}

# Map (slug, measurement_key fragment) -> UI anomaly_type enum used by API/clients
def anomaly_type_for_measurement(slug: str, measurement_key: str) -> str:
    key = measurement_key.lower()
    if "pressure" in key or (slug == "piezometer" and key == "pressure"):
        return "unusual_pressure_pattern"
    if slug == "tiltmeter" or "tilt" in key:
        return "tilt_trend_deviation"
    if slug == "crack_meter" or "crack" in key:
        return "rapid_crack_change"
    if slug == "data_logger" or key in ("battery", "signal_strength"):
        return "signal_stability_concern"
    if slug == "strain_gauge" or "strain" in key:
        return "strain_trend_deviation"
    if slug == "inclinometer" or "displacement" in key or "angle" in key:
        return "displacement_trend_deviation"
    return "measurement_pattern_deviation"


def measurement_keys_for_device_type_slug(slug: str, schema: dict[str, Any] | None) -> list[str]:
    from apps.tg.services.device_type_effective import measurement_keys_from_schema

    keys = measurement_keys_from_schema(schema or {})
    if keys:
        return keys
    if slug in MEASUREMENT_KEYS_BY_SLUG:
        return MEASUREMENT_KEYS_BY_SLUG[slug]
    legacy = schema or {}
    return [
        k
        for k in legacy.keys()
        if k not in ("schema_version", "measurements", "ingest_validation_mode")
    ]
