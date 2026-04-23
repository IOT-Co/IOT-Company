"""
Resolve effective DeviceType JSON for a Device after merges:
  DeviceType → CompanyDeviceTypePolicy → Device.custom_config
"""
from __future__ import annotations

import copy
from typing import Any

from apps.tg.models import Company, CompanyDeviceTypePolicy, Device, DeviceType


def deep_merge(base: dict[str, Any], overlay: dict[str, Any]) -> dict[str, Any]:
    out = copy.deepcopy(base) if base else {}
    for k, v in (overlay or {}).items():
        if (
            k in out
            and isinstance(out[k], dict)
            and isinstance(v, dict)
            and not k.startswith("_")
        ):
            out[k] = deep_merge(out[k], v)
        else:
            out[k] = copy.deepcopy(v) if isinstance(v, dict) else v
    return out


def normalize_measurement_schema(raw: dict[str, Any] | None) -> dict[str, Any]:
    """Return v1-shaped measurement_schema; accept legacy map of key -> {unit}."""
    if not raw:
        return {"schema_version": 1, "measurements": [], "ingest_validation_mode": "off"}
    if raw.get("schema_version") == 1:
        return {
            "schema_version": 1,
            "measurements": list(raw.get("measurements") or []),
            "ingest_validation_mode": raw.get("ingest_validation_mode", "off"),
        }
    measurements = []
    for k, v in raw.items():
        if k in ("schema_version", "measurements", "ingest_validation_mode"):
            continue
        if isinstance(v, dict):
            measurements.append(
                {
                    "key": k,
                    "label": k.replace("_", " ").title(),
                    "unit": v.get("unit", ""),
                    "type": v.get("type", "numeric"),
                    "required_for_ingest": v.get("required_for_ingest", False),
                }
            )
    return {
        "schema_version": 1,
        "measurements": measurements,
        "ingest_validation_mode": raw.get("ingest_validation_mode", "off"),
    }


def measurement_keys_from_schema(ms: dict[str, Any]) -> list[str]:
    n = normalize_measurement_schema(ms)
    return [m["key"] for m in n.get("measurements", []) if m.get("key")]


def ingest_validation_mode(ms: dict[str, Any] | None) -> str:
    n = normalize_measurement_schema(ms or {})
    return str(n.get("ingest_validation_mode", "off"))


def allowed_measurement_keys(ms: dict[str, Any] | None) -> set[str]:
    return set(measurement_keys_from_schema(ms or {}))


def company_policy_for(device: Device) -> CompanyDeviceTypePolicy | None:
    company: Company = device.project.company
    return CompanyDeviceTypePolicy.objects.filter(
        company=company, device_type=device.device_type
    ).first()


def effective_measurement_schema(device: Device) -> dict[str, Any]:
    dt: DeviceType = device.device_type
    return normalize_measurement_schema(dt.measurement_schema or {})


def effective_visualization_config(device: Device) -> dict[str, Any]:
    dt = device.device_type
    base = dict(dt.visualization_config or {})
    if not base.get("series"):
        base["schema_version"] = base.get("schema_version", 1)
        base["series"] = []
    cc = device.custom_config or {}
    viz_ov = cc.get("visualization") if isinstance(cc.get("visualization"), dict) else {}
    return deep_merge(base, viz_ov)


def effective_ai_config(device: Device) -> dict[str, Any]:
    from apps.tg.services.device_ai_profile import (
        FORECAST_HORIZONS_BY_SLUG,
        MEASUREMENT_KEYS_BY_SLUG,
        anomaly_type_for_measurement,
    )

    dt = device.device_type
    slug = dt.slug
    base = dict(dt.ai_config or {})

    if not base.get("measurement_keys"):
        keys = MEASUREMENT_KEYS_BY_SLUG.get(slug)
        if not keys:
            keys = measurement_keys_from_schema(dt.measurement_schema or {})
        base["measurement_keys"] = list(keys)
    if not base.get("forecast_horizons"):
        base["forecast_horizons"] = list(FORECAST_HORIZONS_BY_SLUG.get(slug, ["24h", "7d"]))
    base.setdefault("schema_version", 1)
    base.setdefault("sensitivity", 1.0)
    base.setdefault("features", {"anomaly": True, "predictive": True})
    base.setdefault("per_key", {})

    pol = company_policy_for(device)
    if pol:
        base = deep_merge(base, pol.ai_overrides or {})
        ff = pol.feature_flags or {}
        feats = dict(base.get("features") or {})
        if "ai_anomaly" in ff:
            feats["anomaly"] = bool(ff["ai_anomaly"])
        if "ai_predictive" in ff:
            feats["predictive"] = bool(ff["ai_predictive"])
        base["features"] = feats

    cc = device.custom_config or {}
    ai_ov = cc.get("ai") if isinstance(cc.get("ai"), dict) else {}
    base = deep_merge(base, ai_ov)

    # Ensure per_key entries have anomaly_type fallback
    per_key = dict(base.get("per_key") or {})
    for k in base.get("measurement_keys") or []:
        pk = dict(per_key.get(k) or {})
        if "anomaly_type" not in pk:
            pk["anomaly_type"] = anomaly_type_for_measurement(slug, k)
        per_key[k] = pk
    base["per_key"] = per_key
    return base


def ai_params_for_key(eai: dict[str, Any], key: str) -> dict[str, Any]:
    sens = float(eai.get("sensitivity") or 1.0)
    sens = max(0.25, min(sens, 4.0))
    pk = (eai.get("per_key") or {}).get(key, {})
    z = float(pk.get("z_threshold", 3.5))
    z_eff = z / sens
    min_pts = int(pk.get("min_points", 8))
    return {
        "z_threshold": z_eff,
        "min_points": max(4, min_pts),
        "anomaly_type": pk.get("anomaly_type", "measurement_pattern_deviation"),
    }


def effective_ai_summary(device: Device) -> dict[str, Any]:
    """Compact read-only payload for API clients."""
    eai = effective_ai_config(device)
    return {
        "measurement_keys": eai.get("measurement_keys", []),
        "forecast_horizons": eai.get("forecast_horizons", []),
        "features": eai.get("features", {}),
        "sensitivity": eai.get("sensitivity", 1.0),
    }
