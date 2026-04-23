"""Projects and assets CRUD (optional creation)."""

from __future__ import annotations

import time

from tests.e2e.helpers import E2EContext, err_detail, mk_result, results_list
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    if ctx.config.validate_credentials():
        out.append(mk_result("projects", "list", passed=False, skipped=True, message="no credentials"))
        return out

    t0 = time.perf_counter()
    try:
        r = ctx.client.request("GET", "/api/projects/")
        if not r.ok:
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        rows = results_list(r.body)
        if rows:
            ctx.project_id = int(rows[0]["id"])
            out.append(
                mk_result(
                    "projects",
                    "list",
                    passed=True,
                    duration_s=time.perf_counter() - t0,
                    message=f"using project {ctx.project_id}",
                )
            )
        elif ctx.config.allow_creation and ctx.config.allow_mutation:
            r2 = ctx.client.request(
                "POST",
                "/api/projects/",
                json_body={"name": f"E2E Program {int(time.time())}", "status": "active"},
            )
            if not r2.ok:
                raise RuntimeError(f"create project {r2.status_code}: {err_detail(r2)}")
            b = r2.body if isinstance(r2.body, dict) else {}
            ctx.project_id = int(b["id"])
            out.append(
                mk_result(
                    "projects",
                    "create",
                    passed=True,
                    duration_s=time.perf_counter() - t0,
                    message=f"created {ctx.project_id}",
                )
            )
        else:
            out.append(
                mk_result(
                    "projects",
                    "list",
                    passed=False,
                    duration_s=time.perf_counter() - t0,
                    message="no projects and creation disabled",
                )
            )
            return out
    except Exception as e:
        out.append(
            mk_result(
                "projects",
                "list_or_create",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )
        return out

    if not ctx.project_id:
        return out

    t1 = time.perf_counter()
    try:
        r = ctx.client.request("GET", f"/api/assets/?project={ctx.project_id}")
        if not r.ok:
            raise RuntimeError(f"assets {r.status_code}: {err_detail(r)}")
        assets = results_list(r.body)
        if assets:
            ctx.asset_id = int(assets[0]["id"])
            out.append(
                mk_result(
                    "projects",
                    "asset_reuse",
                    passed=True,
                    duration_s=time.perf_counter() - t1,
                    message=f"asset {ctx.asset_id}",
                )
            )
        elif ctx.config.allow_creation and ctx.config.allow_mutation:
            r2 = ctx.client.request(
                "POST",
                "/api/assets/",
                json_body={
                    "project": ctx.project_id,
                    "name": f"E2E Asset {int(time.time())}",
                    "asset_type": "site",
                    "status": "active",
                },
            )
            if not r2.ok:
                raise RuntimeError(f"create asset {r2.status_code}: {err_detail(r2)}")
            b = r2.body if isinstance(r2.body, dict) else {}
            ctx.asset_id = int(b["id"])
            out.append(
                mk_result(
                    "projects",
                    "asset_create",
                    passed=True,
                    duration_s=time.perf_counter() - t1,
                    message=f"asset {ctx.asset_id}",
                )
            )
        else:
            out.append(
                mk_result(
                    "projects",
                    "asset_skip",
                    passed=True,
                    skipped=True,
                    duration_s=time.perf_counter() - t1,
                    message="no asset; creation disabled",
                )
            )
    except Exception as e:
        out.append(
            mk_result(
                "projects",
                "assets",
                passed=False,
                duration_s=time.perf_counter() - t1,
                message=str(e),
                detail={"error": str(e)},
            )
        )
    return out
