"""IoT HTTP ingest (device key) and live device state."""

from __future__ import annotations

import time
from datetime import datetime, timezone

from tests.e2e.helpers import E2EContext, err_detail, mk_result
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    if not ctx.api_key or not ctx.device_serial:
        out.append(
            mk_result("ingest", "post_telemetry", passed=False, skipped=True, message="no device key")
        )
        return out

    ts = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    body = {
        "device_serial": ctx.device_serial,
        "timestamp": ts,
        "measurements": {"temperature": 20.0, "humidity": 45.0},
        "battery": 90,
        "signal_strength": -65,
        "status": "online",
    }

    t0 = time.perf_counter()
    try:
        r = ctx.client.request(
            "POST",
            "/api/iot/ingest/",
            json_body=body,
            auth=False,
            device_key=ctx.api_key,
        )
        if r.status_code not in (200, 201):
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        out.append(
            mk_result(
                "ingest",
                "post_telemetry",
                passed=True,
                duration_s=time.perf_counter() - t0,
                message=f"HTTP {r.status_code}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "ingest",
                "post_telemetry",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e), "payload": body},
            )
        )
        return out

    t1 = time.perf_counter()
    try:
        if not ctx.device_id:
            raise RuntimeError("no device_id on context")
        dr = ctx.client.request("GET", f"/api/devices/{ctx.device_id}/")
        if not dr.ok:
            raise RuntimeError(f"get device {dr.status_code}: {err_detail(dr)}")
        db = dr.body if isinstance(dr.body, dict) else {}
        ls = db.get("last_seen")
        st = str(db.get("status") or "")
        ob = str(db.get("onboarding_state") or "")
        if not ls:
            raise RuntimeError("last_seen still empty after ingest")
        out.append(
            mk_result(
                "ingest",
                "device_last_seen",
                passed=True,
                duration_s=time.perf_counter() - t1,
                message=f"status={st} onboarding={ob}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "ingest",
                "device_last_seen",
                passed=False,
                duration_s=time.perf_counter() - t1,
                message=str(e),
                detail={"error": str(e)},
            )
        )

    return out
