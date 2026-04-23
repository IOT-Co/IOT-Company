"""JWT login and /auth/me."""

from __future__ import annotations

import time

from tests.e2e.helpers import E2EContext, err_detail, mk_result
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    err = ctx.config.validate_credentials()
    if err:
        out.append(mk_result("auth", "login", passed=False, skipped=True, message=err))
        out.append(mk_result("auth", "me", passed=False, skipped=True, message=err))
        return out

    t0 = time.perf_counter()
    try:
        r = ctx.client.request(
            "POST",
            "/api/auth/login/",
            json_body={
                "email": ctx.config.test_user_email,
                "password": ctx.config.test_user_password,
            },
            auth=False,
        )
        if not r.ok:
            raise RuntimeError(f"login {r.status_code}: {err_detail(r)}")
        body = r.body if isinstance(r.body, dict) else {}
        access = body.get("access")
        if not access:
            raise RuntimeError("no access token in login response")
        ctx.client.set_tokens(access, body.get("refresh"))
        out.append(
            mk_result("auth", "login", passed=True, duration_s=time.perf_counter() - t0)
        )
    except Exception as e:
        out.append(
            mk_result(
                "auth",
                "login",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )
        return out

    t1 = time.perf_counter()
    try:
        r2 = ctx.client.request("GET", "/api/auth/me/")
        if not r2.ok:
            raise RuntimeError(f"me {r2.status_code}: {err_detail(r2)}")
        me = r2.body if isinstance(r2.body, dict) else {}
        if "email" not in me:
            raise RuntimeError("me response missing email")
        ctx.company_id = me.get("company")
        out.append(
            mk_result("auth", "me", passed=True, duration_s=time.perf_counter() - t1)
        )
    except Exception as e:
        out.append(
            mk_result(
                "auth",
                "me",
                passed=False,
                duration_s=time.perf_counter() - t1,
                message=str(e),
                detail={"error": str(e)},
            )
        )
    return out
