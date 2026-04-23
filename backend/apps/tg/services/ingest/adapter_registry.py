"""Resolve ingest adapter from URL vendor, DeviceType.ingest_adapter, or ingest_mapping."""

from __future__ import annotations

import re
from typing import TYPE_CHECKING

from apps.tg.services.ingest.adapters.dragino_adapter import DraginoAdapter
from apps.tg.services.ingest.adapters.generic_http_adapter import GenericHttpAdapter
from apps.tg.services.ingest.adapters.milesight_adapter import MilesightAdapter
from apps.tg.services.ingest.adapters.shelly_adapter import ShellyAdapter
from apps.tg.services.ingest.adapters.ttn_adapter import TtnLorawanAdapter
from apps.tg.services.ingest.base_adapter import BaseIngestAdapter
from apps.tg.services.ingest.errors import UnknownAdapterError
from apps.tg.services.ingest.mapping import merged_ingest_mapping

if TYPE_CHECKING:
    from apps.tg.models import Device

_SLUG_RE = re.compile(r"^[a-z][a-z0-9_]*$")

_INSTANCES: dict[str, BaseIngestAdapter] = {
    "generic_http": GenericHttpAdapter(),
    "generic": GenericHttpAdapter(),
    "shelly": ShellyAdapter(),
    "dragino": DraginoAdapter(),
    "milesight": MilesightAdapter(),
    "ttn": TtnLorawanAdapter(),
}


def registered_adapter_slugs() -> list[str]:
    """Distinct slugs for admin/docs (exclude alias ``generic``)."""
    return sorted({k for k in _INSTANCES if k != "generic"})


def _normalize_slug(raw: str | None) -> str:
    if not raw:
        return ""
    s = raw.strip().lower().replace("-", "_")
    if not s or not _SLUG_RE.match(s):
        return ""
    return s


def get_adapter(slug: str) -> BaseIngestAdapter:
    key = _normalize_slug(slug)
    if not key:
        raise UnknownAdapterError(slug or "")
    if key == "generic":
        key = "generic_http"
    inst = _INSTANCES.get(key)
    if inst is None:
        raise UnknownAdapterError(key)
    return inst


def resolve_adapter(device: Device, url_vendor: str | None) -> BaseIngestAdapter:
    """
    Resolution order:
    1. URL path vendor (if present and valid)
    2. merged ingest_mapping.adapter (device metadata wins over type schema)
    3. DeviceType.ingest_adapter
    4. generic_http
    """
    uv = _normalize_slug(url_vendor)
    if uv:
        return get_adapter(uv)

    merged = merged_ingest_mapping(device)
    cfg_adapter = _normalize_slug(merged.get("adapter") or "")
    if cfg_adapter:
        return get_adapter(cfg_adapter)

    dt = device.device_type
    dt_slug = ""
    if dt is not None:
        dt_slug = _normalize_slug(getattr(dt, "ingest_adapter", None) or "")

    if dt_slug:
        return get_adapter(dt_slug)

    return _INSTANCES["generic_http"]
