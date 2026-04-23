"""Lightweight validation for DeviceType JSON fields (admin / ops)."""

from __future__ import annotations

from typing import Any


def validate_measurement_schema(data: Any) -> list[str]:
    errors: list[str] = []
    if data is None or data == {}:
        return errors
    if not isinstance(data, dict):
        return ["measurement_schema must be a JSON object."]
    measurements = data.get("measurements")
    if measurements is not None:
        if not isinstance(measurements, list):
            errors.append('"measurements" must be a list when present.')
        else:
            for i, m in enumerate(measurements):
                if not isinstance(m, dict):
                    errors.append(f"measurements[{i}] must be an object.")
                    continue
                key = m.get("key")
                if key is not None and not isinstance(key, str):
                    errors.append(f"measurements[{i}].key must be a string.")
    mode = data.get("ingest_validation_mode")
    if mode is not None and mode not in ("off", "warn", "strict"):
        errors.append('ingest_validation_mode must be "off", "warn", or "strict".')
    im = data.get("ingest_mapping")
    if im is not None:
        if not isinstance(im, dict):
            errors.append('"ingest_mapping" must be a JSON object when present.')
        else:
            vk = im.get("vendor_keys")
            if vk is not None and not isinstance(vk, dict):
                errors.append('"ingest_mapping.vendor_keys" must be an object.')
            vp = im.get("vendor_preset")
            if vp is not None and not isinstance(vp, str):
                errors.append('"ingest_mapping.vendor_preset" must be a string.')
            fm = im.get("field_map")
            if fm is not None and not isinstance(fm, dict):
                errors.append('"ingest_mapping.field_map" must be an object.')
    return errors


def validate_visualization_config(data: Any) -> list[str]:
    errors: list[str] = []
    if data is None or data == {}:
        return errors
    if not isinstance(data, dict):
        return ["visualization_config must be a JSON object."]
    series = data.get("series")
    if series is not None:
        if not isinstance(series, list):
            errors.append('"series" must be a list when present.')
        else:
            for i, s in enumerate(series):
                if not isinstance(s, dict):
                    errors.append(f"series[{i}] must be an object.")
                    continue
                chart = s.get("chart")
                if chart is not None and chart not in ("area", "line", "bar"):
                    errors.append(
                        f"series[{i}].chart should be area, line, or bar (got {chart!r})."
                    )
    return errors


def validate_ai_config(data: Any) -> list[str]:
    errors: list[str] = []
    if data is None or data == {}:
        return errors
    if not isinstance(data, dict):
        return ["ai_config must be a JSON object."]
    keys = data.get("measurement_keys")
    if keys is not None and not isinstance(keys, list):
        errors.append('"measurement_keys" must be a list when present.')
    return errors


def validate_integration_capabilities(data: Any) -> list[str]:
    errors: list[str] = []
    if data is None or data == {}:
        return errors
    if not isinstance(data, dict):
        return ["integration_capabilities must be a JSON object."]
    for key in ("push", "poll", "bridge"):
        if key in data and not isinstance(data[key], bool):
            errors.append(f'integration_capabilities["{key}"] must be a boolean when present.')
    return errors


def validate_device_type_json_fields(
    measurement_schema: Any,
    visualization_config: Any,
    ai_config: Any,
    units_config: Any,
    default_thresholds: Any,
    integration_capabilities: Any = None,
) -> list[str]:
    errs: list[str] = []
    errs.extend(validate_measurement_schema(measurement_schema))
    errs.extend(validate_visualization_config(visualization_config))
    errs.extend(validate_ai_config(ai_config))
    errs.extend(validate_integration_capabilities(integration_capabilities))
    for label, blob in (
        ("units_config", units_config),
        ("default_thresholds", default_thresholds),
    ):
        if blob not in (None, {}) and not isinstance(blob, dict):
            errs.append(f"{label} must be a JSON object.")
    return errs
