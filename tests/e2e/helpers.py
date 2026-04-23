"""Shared helpers: polling, context, API response extraction."""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from typing import Any, Callable

from tests.e2e.client import ApiClient, ApiResponse
from tests.e2e.config import E2EConfig


@dataclass
class E2EContext:
    config: E2EConfig
    client: ApiClient
    project_id: int | None = None
    asset_id: int | None = None
    device_id: int | None = None
    device_serial: str | None = None
    device_type_id: int | None = None
    api_key: str | None = None
    company_id: int | None = None
    threshold_id: int | None = None
    alert_id: int | None = None
    report_id: int | None = None
    export_job_id: int | None = None
    notes: dict[str, Any] = field(default_factory=dict)


def results_list(body: Any) -> list[dict[str, Any]]:
    if isinstance(body, dict) and "results" in body:
        r = body["results"]
        return r if isinstance(r, list) else []
    if isinstance(body, list):
        return body
    return []


def poll_until(
    fn: Callable[[], bool],
    *,
    cfg: E2EConfig,
    desc: str = "condition",
) -> bool:
    deadline = time.monotonic() + cfg.poll_max_wait_s
    while time.monotonic() < deadline:
        try:
            if fn():
                return True
        except Exception:
            pass
        time.sleep(cfg.poll_interval_s)
    return False


def err_detail(resp: ApiResponse) -> str:
    b = resp.body
    if isinstance(b, dict):
        d = b.get("detail")
        if isinstance(d, str):
            return d
        return str(b)[:800]
    return (resp.raw_text or "")[:800]


def mk_result(
    suite: str,
    name: str,
    *,
    passed: bool,
    skipped: bool = False,
    duration_s: float = 0.0,
    message: str = "",
    detail: dict[str, Any] | None = None,
):
    from tests.e2e.report import TestResult

    return TestResult(
        suite=suite,
        name=name,
        passed=passed,
        skipped=skipped,
        duration_s=duration_s,
        message=message,
        detail=detail or {},
    )


def run_timed(suite: str, name: str, fn: Callable[[], None]):
    import time
    from tests.e2e.report import TestResult

    t0 = time.perf_counter()
    try:
        fn()
        return TestResult(
            suite=suite,
            name=name,
            passed=True,
            duration_s=time.perf_counter() - t0,
        )
    except Exception as e:
        return TestResult(
            suite=suite,
            name=name,
            passed=False,
            duration_s=time.perf_counter() - t0,
            message=str(e),
            detail={"error": str(e)},
        )
