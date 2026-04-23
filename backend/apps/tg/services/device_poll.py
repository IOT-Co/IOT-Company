"""Scheduled HTTP polling for devices with ``connection_mode=poll``."""

from __future__ import annotations

import json
import logging
import urllib.error
import urllib.request
from datetime import timedelta
from typing import Any

from django.utils import timezone
from django.utils.dateparse import parse_datetime

from apps.tg.models import Device
from apps.tg.serializers import IngestSerializer
from apps.tg.services.ingest.errors import IngestAdapterError, UnknownAdapterError
from apps.tg.services.ingest.pipeline import normalize_ingest_payload_with_meta
from apps.tg.services.telemetry_ingest_pipeline import ingest_telemetry_core

_logger = logging.getLogger(__name__)


def _device_meta(device: Device) -> dict[str, Any]:
    return dict(device.metadata) if isinstance(device.metadata, dict) else {}


def record_poll_failure(device: Device, message: str) -> None:
    meta = _device_meta(device)
    prev = meta.get("poll")
    block: dict[str, Any] = dict(prev) if isinstance(prev, dict) else {}
    n = int(block.get("consecutive_failures") or 0) + 1
    block["last_poll_attempt_at"] = timezone.now().isoformat()
    block["last_error"] = (message or "error")[:500]
    block["consecutive_failures"] = n
    meta["poll"] = block
    device.metadata = meta
    device.save(update_fields=["metadata", "updated_at"])


def record_poll_success(device: Device) -> None:
    meta = _device_meta(device)
    prev = meta.get("poll")
    block: dict[str, Any] = dict(prev) if isinstance(prev, dict) else {}
    block["last_poll_attempt_at"] = timezone.now().isoformat()
    block["last_success_at"] = timezone.now().isoformat()
    block["consecutive_failures"] = 0
    block.pop("last_error", None)
    meta["poll"] = block
    device.metadata = meta
    device.save(update_fields=["metadata", "updated_at"])


def should_attempt_poll(device: Device, cfg: dict[str, Any]) -> bool:
    interval = int(cfg.get("interval_seconds") or 300)
    if interval < 10:
        interval = 10
    meta = _device_meta(device)
    prev = meta.get("poll")
    if not isinstance(prev, dict):
        return True
    last_s = prev.get("last_poll_attempt_at")
    if not last_s or not isinstance(last_s, str):
        return True
    parsed = parse_datetime(last_s)
    if not parsed:
        return True
    if timezone.is_naive(parsed):
        parsed = timezone.make_aware(parsed, timezone.get_current_timezone())
    return timezone.now() - parsed >= timedelta(seconds=interval)


def _http_fetch_json(cfg: dict[str, Any]) -> dict[str, Any]:
    url = (cfg.get("endpoint_url") or cfg.get("url") or "").strip()
    if not url:
        raise ValueError("missing endpoint_url")
    method = (cfg.get("method") or "GET").upper()
    if method not in ("GET", "POST"):
        method = "GET"
    timeout = int(cfg.get("timeout_seconds") or 30)
    if timeout < 1:
        timeout = 30
    if timeout > 120:
        timeout = 120
    headers_in = cfg.get("headers")
    headers: dict[str, str] = {}
    if isinstance(headers_in, dict):
        for k, v in headers_in.items():
            if k is not None and v is not None:
                headers[str(k)] = str(v)

    data_bytes: bytes | None = None
    if method == "POST":
        body_cfg = cfg.get("body")
        if isinstance(body_cfg, dict):
            data_bytes = json.dumps(body_cfg).encode("utf-8")
        elif isinstance(body_cfg, str) and body_cfg.strip():
            data_bytes = body_cfg.strip().encode("utf-8")
        if data_bytes is not None:
            headers.setdefault("Content-Type", "application/json")

    req = urllib.request.Request(url, data=data_bytes, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
    except urllib.error.HTTPError as e:
        raise ValueError(f"HTTP {e.code}: {e.reason}") from e
    except urllib.error.URLError as e:
        raise ValueError(str(e.reason or e)) from e
    if not raw:
        return {}
    try:
        parsed = json.loads(raw.decode("utf-8", errors="replace"))
    except json.JSONDecodeError as e:
        raise ValueError(f"invalid JSON: {e}") from e
    if not isinstance(parsed, dict):
        raise ValueError("response JSON must be an object")
    return parsed


def poll_one_device(device: Device, *, force: bool = False) -> dict[str, Any]:
    """
    Fetch ``polling_config.endpoint_url``, normalize, validate, ``ingest_telemetry_core``.
    Caller must pass a fresh ``device`` from DB (select_related device_type, project).
    """
    if device.onboarding_state == "retired":
        return {"ok": False, "skipped": True, "reason": "retired"}
    if device.connection_mode != "poll":
        return {"ok": False, "skipped": True, "reason": "not_poll_mode"}

    cfg = device.polling_config if isinstance(device.polling_config, dict) else {}
    if not force and not should_attempt_poll(device, cfg):
        return {"ok": True, "skipped": True, "reason": "interval"}

    try:
        body = _http_fetch_json(cfg)
        if isinstance(body, dict):
            if body.get("error"):
                raise ValueError(f"RPC error: {body.get('error')}")
            res = body.get("result")
            if isinstance(res, dict):
                body = res
    except ValueError as e:
        msg = str(e)
        _logger.warning("device_poll fetch failed device_id=%s %s", device.pk, msg)
        record_poll_failure(device, msg)
        return {"ok": False, "error": msg}

    merged = {**body, "device_serial": device.serial_number}
    try:
        normalized, ingest_meta = normalize_ingest_payload_with_meta(
            merged, device, url_vendor=None
        )
    except (UnknownAdapterError, IngestAdapterError) as e:
        msg = getattr(e, "message", str(e))
        record_poll_failure(device, msg)
        return {"ok": False, "error": msg}

    raw_for_db = dict(merged)
    if ingest_meta:
        raw_for_db["_ingest_meta"] = ingest_meta

    ser = IngestSerializer(data=normalized)
    if not ser.is_valid():
        msg = json.dumps(ser.errors)[:500]
        record_poll_failure(device, msg)
        return {"ok": False, "error": msg}

    resp = ingest_telemetry_core(
        device, ser.validated_data, raw_for_db, ingest_source="poll"
    )
    if resp.status_code != 201:
        detail = getattr(resp, "data", {}) or {}
        msg = str(detail.get("detail", detail))[:500]
        record_poll_failure(device, msg or "ingest rejected")
        return {"ok": False, "error": msg or "ingest rejected"}

    device.refresh_from_db(fields=["metadata"])
    record_poll_success(device)
    return {"ok": True, "reading_id": resp.data.get("id")}


def run_scheduled_polls() -> dict[str, int]:
    """Iterate poll-mode devices; used by Celery beat."""
    qs = (
        Device.objects.filter(connection_mode="poll")
        .exclude(onboarding_state="retired")
        .select_related("device_type", "project", "project__company", "asset")
    )
    stats = {"candidates": 0, "attempted": 0, "ingested": 0, "skipped": 0, "failed": 0}
    for device in qs.iterator(chunk_size=50):
        stats["candidates"] += 1
        cfg = device.polling_config if isinstance(device.polling_config, dict) else {}
        if not (cfg.get("endpoint_url") or cfg.get("url") or "").strip():
            stats["skipped"] += 1
            continue
        r = poll_one_device(device, force=False)
        if r.get("skipped"):
            stats["skipped"] += 1
            continue
        stats["attempted"] += 1
        if r.get("ok"):
            stats["ingested"] += 1
        else:
            stats["failed"] += 1
    return stats
