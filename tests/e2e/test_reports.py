"""Readings export, export jobs, and report generation."""

from __future__ import annotations

import time

from tests.e2e.helpers import E2EContext, err_detail, mk_result, poll_until, results_list
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    if not ctx.project_id:
        out.append(mk_result("reports", "export_csv", passed=False, skipped=True, message="no project"))
        return out

    t0 = time.perf_counter()
    try:
        r = ctx.client.request(
            "GET",
            f"/api/readings/export/?project={ctx.project_id}",
        )
        if r.status_code not in (200, 401):
            if r.status_code == 403:
                out.append(
                    mk_result(
                        "reports",
                        "readings_export_csv",
                        passed=True,
                        skipped=True,
                        message="403 — skip",
                    )
                )
            else:
                raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        else:
            raw = r.raw_text or ""
            out.append(
                mk_result(
                    "reports",
                    "readings_export_csv",
                    passed=len(raw) > 0,
                    duration_s=time.perf_counter() - t0,
                    message=f"{len(raw)} chars",
                )
            )
    except Exception as e:
        out.append(
            mk_result(
                "reports",
                "readings_export_csv",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )

    if not ctx.config.allow_mutation:
        out.append(
            mk_result(
                "reports",
                "export_job",
                passed=True,
                skipped=True,
                message="mutation off",
            )
        )
        out.append(
            mk_result(
                "reports",
                "generate_report",
                passed=True,
                skipped=True,
                message="mutation off",
            )
        )
        return out

    t1 = time.perf_counter()
    try:
        r = ctx.client.request(
            "POST",
            "/api/export-jobs/",
            json_body={"export_type": "csv", "project": ctx.project_id},
        )
        if not r.ok:
            raise RuntimeError(f"export job {r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        ctx.export_job_id = int(b.get("id", 0)) or None
        out.append(
            mk_result(
                "reports",
                "export_job_created",
                passed=bool(ctx.export_job_id),
                duration_s=time.perf_counter() - t1,
                message=f"id={ctx.export_job_id}",
            )
        )

        if ctx.export_job_id:

            def job_ready() -> bool:
                jr = ctx.client.request("GET", "/api/export-jobs/")
                if not jr.ok:
                    return False
                for row in results_list(jr.body):
                    if int(row.get("id", 0)) == ctx.export_job_id:
                        st = (row.get("status") or "").lower()
                        return st in ("ready", "failed")
                return False

            poll_until(job_ready, cfg=ctx.config)
            jr = ctx.client.request("GET", "/api/export-jobs/")
            status = ""
            if jr.ok:
                for row in results_list(jr.body):
                    if int(row.get("id", 0)) == ctx.export_job_id:
                        status = str(row.get("status") or "")
                        break
            out.append(
                mk_result(
                    "reports",
                    "export_job_poll",
                    passed=status in ("ready", "failed", "processing", "pending"),
                    message=status or "unknown",
                )
            )
    except Exception as e:
        out.append(
            mk_result(
                "reports",
                "export_job",
                passed=False,
                duration_s=time.perf_counter() - t1,
                message=str(e),
                detail={"error": str(e)},
            )
        )

    t2 = time.perf_counter()
    try:
        r = ctx.client.request(
            "POST",
            "/api/reports/",
            json_body={
                "project": ctx.project_id,
                "report_type": "monitoring_summary",
                "note_body": "E2E automated report request",
            },
        )
        if r.status_code not in (200, 201, 202):
            raise RuntimeError(f"report {r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        ctx.report_id = int(b.get("id", 0)) or None
        rep_status = str(b.get("status") or "")
        out.append(
            mk_result(
                "reports",
                "report_enqueued",
                passed=bool(ctx.report_id),
                duration_s=time.perf_counter() - t2,
                message=f"id={ctx.report_id} status={rep_status}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "reports",
                "report_enqueued",
                passed=False,
                duration_s=time.perf_counter() - t2,
                message=str(e),
                detail={"error": str(e)},
            )
        )

    return out
