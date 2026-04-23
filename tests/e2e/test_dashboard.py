"""Dashboard aggregated insights."""

from __future__ import annotations

import time

from tests.e2e.helpers import E2EContext, err_detail, mk_result
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    if ctx.config.validate_credentials():
        out.append(mk_result("dashboard", "insights", passed=False, skipped=True, message="no credentials"))
        return out

    t0 = time.perf_counter()
    try:
        q = f"/api/dashboard/insights/"
        if ctx.project_id:
            q = f"/api/dashboard/insights/?project_id={ctx.project_id}"
        r = ctx.client.request("GET", q)
        if not r.ok:
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        keys = ("open_anomalies", "predictions_at_risk", "devices_needing_attention")
        ok = all(k in b for k in keys)
        out.append(
            mk_result(
                "dashboard",
                "insights",
                passed=ok,
                duration_s=time.perf_counter() - t0,
                message=str({k: b.get(k) for k in keys}),
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "dashboard",
                "insights",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )
    return out
