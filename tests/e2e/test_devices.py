"""Device types and device registration."""

from __future__ import annotations

import time

from tests.e2e.helpers import E2EContext, err_detail, mk_result, results_list
from tests.e2e.report import TestResult


def run_suite(ctx: E2EContext) -> list[TestResult]:
    out: list[TestResult] = []
    if ctx.config.validate_credentials():
        out.append(mk_result("devices", "types", passed=False, skipped=True, message="no credentials"))
        return out
    if not ctx.project_id:
        out.append(mk_result("devices", "types", passed=False, skipped=True, message="no project"))
        return out

    t0 = time.perf_counter()
    try:
        r = ctx.client.request("GET", "/api/device-types/")
        if not r.ok:
            raise RuntimeError(f"{r.status_code}: {err_detail(r)}")
        types = results_list(r.body)
        if not types:
            raise RuntimeError("no device types in API (seed or create one in admin)")
        ctx.device_type_id = int(types[0]["id"])
        out.append(
            mk_result(
                "devices",
                "types_list",
                passed=True,
                duration_s=time.perf_counter() - t0,
                message=f"type {ctx.device_type_id}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "devices",
                "types_list",
                passed=False,
                duration_s=time.perf_counter() - t0,
                message=str(e),
                detail={"error": str(e)},
            )
        )
        return out

    if not ctx.config.allow_mutation:
        out.append(
            mk_result(
                "devices",
                "register",
                passed=True,
                skipped=True,
                message="TEST_ALLOW_MUTATION=0",
            )
        )
        return out

    t1 = time.perf_counter()
    try:
        payload = {
            "serial_number": ctx.config.test_device_serial,
            "display_name": "E2E device",
            "model_name": "e2e",
            "device_type": ctx.device_type_id,
            "project": ctx.project_id,
        }
        if ctx.asset_id:
            payload["asset"] = ctx.asset_id
        r = ctx.client.request("POST", "/api/devices/", json_body=payload)
        if not r.ok:
            raise RuntimeError(f"create device {r.status_code}: {err_detail(r)}")
        b = r.body if isinstance(r.body, dict) else {}
        ctx.device_id = int(b["id"])
        ctx.device_serial = str(b.get("serial_number") or ctx.config.test_device_serial)
        key = b.get("plain_api_key")
        if key:
            ctx.api_key = str(key)
        else:
            gr = ctx.client.request("POST", f"/api/devices/{ctx.device_id}/generate-key/")
            if gr.ok and isinstance(gr.body, dict) and gr.body.get("api_key"):
                ctx.api_key = str(gr.body["api_key"])
            else:
                raise RuntimeError(f"no api key from create or generate-key: {err_detail(gr)}")
        out.append(
            mk_result(
                "devices",
                "register",
                passed=True,
                duration_s=time.perf_counter() - t1,
                message=f"device {ctx.device_id}",
            )
        )
    except Exception as e:
        out.append(
            mk_result(
                "devices",
                "register",
                passed=False,
                duration_s=time.perf_counter() - t1,
                message=str(e),
                detail={"error": str(e)},
            )
        )
    return out
