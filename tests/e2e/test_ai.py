"""AI endpoints: summary, assistant, report draft, optional alert explain."""

from __future__ import annotations

import time
from datetime import date, timedelta

from tests.e2e.helpers import E2EContext, err_detail, mk_result
from tests.e2e.report import TestResult


def _nonempty_text(s: object, min_len: int = 12) -> bool:
    if not isinstance(s, str):
        return False
    return len(s.strip()) >= min_len


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    if not ctx.config.ai_enabled:
        for name in (
            "summary_generate",
            "assistant_query",
            "report_draft",
            "alert_explain",
        ):
            out.append(
                mk_result(
                    "ai",
                    name,
                    passed=True,
                    skipped=True,
                    message="TEST_AI_ENABLED=0",
                )
            )
        return out

    if ctx.config.validate_credentials() or not ctx.project_id:
        msg = "credentials or project missing"
        for name in (
            "summary_generate",
            "assistant_query",
            "report_draft",
            "alert_explain",
        ):
            out.append(mk_result("ai", name, passed=False, skipped=True, message=msg))
        return out

    end = date.today()
    start = end - timedelta(days=7)

    t0 = time.perf_counter()
    try:
        r = ctx.client.request(
            "POST",
            "/api/ai/summaries/generate/",
            json_body={
                "scope": "project",
                "project_id": ctx.project_id,
                "start_date": start.isoformat(),
                "end_date": end.isoformat(),
                "persist": False,
            },
        )
        if not r.ok:
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        summary = b.get("summary")
        err = b.get("error")
        text_ok = _nonempty_text(summary, 20)
        if err and not text_ok:
            raise RuntimeError(f"AI summary empty/error: {err}")
        if not text_ok:
            raise RuntimeError("summary text too short or missing")
        out.append(
            mk_result(
                "ai",
                "summary_generate",
                passed=True,
                duration_s=time.perf_counter() - t0,
                message=f"chars={len(str(summary))}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "ai",
                "summary_generate",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )

    t1 = time.perf_counter()
    try:
        r = ctx.client.request(
            "POST",
            "/api/ai/assistant/query/",
            json_body={
                "project": ctx.project_id,
                "question": "Summarize device health for this project in one short paragraph.",
            },
        )
        if not r.ok:
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        ans = b.get("answer") or ""
        if not _nonempty_text(ans, 15):
            raise RuntimeError("assistant answer too short")
        out.append(
            mk_result(
                "ai",
                "assistant_query",
                passed=True,
                duration_s=time.perf_counter() - t1,
                message=f"chars={len(str(ans))}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "ai",
                "assistant_query",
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
            "/api/ai/reports/draft/",
            json_body={"project_id": ctx.project_id},
        )
        if not r.ok:
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        if b.get("error"):
            raise RuntimeError(str(b.get("error")))
        blob = " ".join(
            str(x)
            for x in (
                b.get("executive_summary"),
                b.get("alerts_and_deviations"),
                b.get("notable_observations"),
            )
            if x
        )
        if not _nonempty_text(blob, 20):
            raise RuntimeError("report draft content too short")
        out.append(
            mk_result(
                "ai",
                "report_draft",
                passed=True,
                duration_s=time.perf_counter() - t2,
                message=f"chars={len(blob)}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "ai",
                "report_draft",
                passed=False,
                duration_s=time.perf_counter() - t2,
                message=str(e),
                detail={"error": str(e)},
            )
        )

    t3 = time.perf_counter()
    if not ctx.alert_id:
        out.append(
            mk_result(
                "ai",
                "alert_explain",
                passed=True,
                skipped=True,
                message="no alert id from earlier steps",
            )
        )
        return out

    try:
        r = ctx.client.request(
            "POST",
            f"/api/ai/alerts/{ctx.alert_id}/explain/",
            json_body={},
        )
        if not r.ok:
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        if b.get("error"):
            raise RuntimeError(str(b.get("error")))
        expl = b.get("explanation") or ""
        if not _nonempty_text(expl, 15):
            raise RuntimeError("explanation too short")
        out.append(
            mk_result(
                "ai",
                "alert_explain",
                passed=True,
                duration_s=time.perf_counter() - t3,
                message=f"chars={len(expl)}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "ai",
                "alert_explain",
                passed=False,
                duration_s=time.perf_counter() - t3,
                message=str(e),
                detail={"error": str(e)},
            )
        )

    return out
