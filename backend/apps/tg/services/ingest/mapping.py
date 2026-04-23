"""Merged ingest_mapping from DeviceType.measurement_schema and Device.metadata."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from apps.tg.models import Device

# Presets: vendor_preset name -> incoming top-level key -> canonical measurement key
VENDOR_PRESETS: dict[str, dict[str, str]] = {
    "shelly_ht": {
        "tmp": "temperature",
        "temperature": "temperature",
        "hum": "humidity",
        "humidity": "humidity",
    },
}


def _merge_str_maps(*maps: dict[str, str] | None) -> dict[str, str]:
    out: dict[str, str] = {}
    for m in maps:
        if m and isinstance(m, dict):
            for k, v in m.items():
                if isinstance(k, str) and isinstance(v, str):
                    out[k] = v
    return out


def merged_ingest_mapping(device: Device) -> dict[str, Any]:
    """
    Merge type-level and device-level ingest_mapping.

    Supports vendor_keys, vendor_payload_map (alias), field_map (alias of vendor_keys),
    vendor_preset, adapter, field_aliases.
    """
    meta = device.metadata if isinstance(device.metadata, dict) else {}
    dev_map = meta.get("ingest_mapping")
    dev_map = dev_map if isinstance(dev_map, dict) else {}

    schema: dict[str, Any] = {}
    dt = device.device_type
    if dt is not None and isinstance(dt.measurement_schema, dict):
        schema = dt.measurement_schema
    type_map = schema.get("ingest_mapping")
    type_map = type_map if isinstance(type_map, dict) else {}

    preset_name = dev_map.get("vendor_preset") or type_map.get("vendor_preset")
    preset_keys = VENDOR_PRESETS.get(str(preset_name), {}) if preset_name else {}

    vk_dev = dev_map.get("vendor_keys")
    vk_type = type_map.get("vendor_keys")
    vpm_dev = dev_map.get("vendor_payload_map")
    vpm_type = type_map.get("vendor_payload_map")
    fm_dev = dev_map.get("field_map")
    fm_type = type_map.get("field_map")
    vendor_keys = _merge_str_maps(
        preset_keys,
        vk_type if isinstance(vk_type, dict) else None,
        vpm_type if isinstance(vpm_type, dict) else None,
        fm_type if isinstance(fm_type, dict) else None,
        vk_dev if isinstance(vk_dev, dict) else None,
        vpm_dev if isinstance(vpm_dev, dict) else None,
        fm_dev if isinstance(fm_dev, dict) else None,
    )

    fa_type = type_map.get("field_aliases")
    fa_dev = dev_map.get("field_aliases")
    field_aliases = _merge_str_maps(
        fa_type if isinstance(fa_type, dict) else None,
        fa_dev if isinstance(fa_dev, dict) else None,
    )

    adapter = dev_map.get("adapter") or type_map.get("adapter")
    adapter = str(adapter).strip() if adapter else ""

    return {
        "vendor_keys": vendor_keys,
        "field_aliases": field_aliases,
        "adapter": adapter,
        "vendor_preset": str(preset_name) if preset_name else "",
    }
