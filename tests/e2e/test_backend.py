"""Backend API reachability."""

from __future__ import annotations

import time

from tests.e2e.helpers import E2EContext, err_detail, mk_result
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    t0 = time.perf_counter()
    try:
        r = ctx.client.request("GET", "/api/projects/", auth=False)
        if r.status_code not in (200, 401, 403):
            raise RuntimeError(f"unexpected {r.status_code}: {err_detail(r)}")
        out.append(
            mk_result(
                "backend",
                "projects_requires_auth_or_lists",
                passed=True,
                duration_s=time.perf_counter() - t0,
                message=f"HTTP {r.status_code}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "backend",
                "projects_requires_auth_or_lists",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )
    return out
