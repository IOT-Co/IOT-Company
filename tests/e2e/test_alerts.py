"""Threshold + telemetry breach + alert listing."""

from __future__ import annotations

import time
from datetime import datetime, timezone

from tests.e2e.helpers import E2EContext, err_detail, mk_result, poll_until, results_list
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    if not ctx.device_id or not ctx.project_id:
        out.append(mk_result("alerts", "threshold", passed=False, skipped=True, message="no device"))
        return out
    if not ctx.config.allow_mutation:
        out.append(mk_result("alerts", "threshold", passed=True, skipped=True, message="mutation off"))
        return out

    t0 = time.perf_counter()
    try:
        r = ctx.client.request(
            "POST",
            "/api/thresholds/",
            json_body={
                "project": ctx.project_id,
                "device": ctx.device_id,
                "measurement_key": "temperature",
                "operator": "gt",
                "threshold_value": 25.0,
                "severity": "warning",
                "is_active": True,
            },
        )
        if not r.ok:
            raise RuntimeError(f"threshold {r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        ctx.threshold_id = int(b.get("id", 0)) or None
        out.append(
            mk_result(
                "alerts",
                "create_threshold",
                passed=True,
                duration_s=time.perf_counter() - t0,
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "alerts",
                "create_threshold",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )
        return out

    if not ctx.api_key or not ctx.device_serial:
        out.append(mk_result("alerts", "breach_ingest", passed=False, skipped=True, message="no api key"))
        return out

    t1 = time.perf_counter()
    try:
        ts = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        r2 = ctx.client.request(
            "POST",
            "/api/iot/ingest/",
            json_body={
                "device_serial": ctx.device_serial,
                "timestamp": ts,
                "measurements": {"temperature": 99.0, "humidity": 40.0},
                "battery": 88,
                "signal_strength": -70,
                "status": "online",
            },
            auth=False,
            device_key=ctx.api_key,
        )
        if r2.status_code not in (200, 201):
            raise RuntimeError(f"ingest {r2.status_code}: {err_detail(r2)}")
        out.append(
            mk_result(
                "alerts",
                "breach_ingest",
                passed=True,
                duration_s=time.perf_counter() - t1,
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "alerts",
                "breach_ingest",
                passed=False,
                duration_s=time.perf_counter() - t1,
                message=str(e),
                detail={"error": str(e)},
            )
        )
        return out

    t2 = time.perf_counter()
    found: dict = {}

    def check() -> bool:
        rr = ctx.client.request(
            "GET",
            f"/api/alerts/?device={ctx.device_id}&page_size=20",
        )
        if not rr.ok:
            return False
        for row in results_list(rr.body):
            if row.get("measurement_key") == "temperature":
                found.clear()
                found.update(row)
                ctx.alert_id = int(row.get("id", 0)) or None
                return True
        return False

    ok = poll_until(check, cfg=ctx.config)
    out.append(
        mk_result(
            "alerts",
            "alert_list_after_breach",
            passed=ok,
            duration_s=time.perf_counter() - t2,
            message="found temperature alert" if ok else "timeout waiting for alert",
            detail=found if found else {},
        )
    )
    return out
