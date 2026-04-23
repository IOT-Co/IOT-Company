"""Frontend reachability (no auth)."""

from __future__ import annotations

import time
import urllib.error
import urllib.request

from tests.e2e.helpers import E2EContext, mk_result
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    cfg = ctx.config

    def check_reachable() -> None:
        req = urllib.request.Request(
            cfg.frontend_url + "/",
            method="GET",
            headers={"User-Agent": "TESTOGAUGE-E2E/1.0"},
        )
        with urllib.request.urlopen(req, timeout=cfg.request_timeout_s) as resp:
            code = resp.getcode()
            if code >= 500:
                raise RuntimeError(f"HTTP {code}")

    t0 = time.perf_counter()
    try:
        check_reachable()
        out.append(
            mk_result(
                "frontend",
                "reachable",
                passed=True,
                duration_s=time.perf_counter() - t0,
                message=cfg.frontend_url,
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "frontend",
                "reachable",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"url": cfg.frontend_url, "error": str(e)},
            )
        )
    return out
