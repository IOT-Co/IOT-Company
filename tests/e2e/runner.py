#!/usr/bin/env python3
"""TESTOGAUGE end-to-end test runner.

Usage (from repository root):
  export TEST_USER_EMAIL=...
  export TEST_USER_PASSWORD=...
  python tests/e2e/runner.py

Local API without Redis (ingest uses Channels WebSockets; Celery tasks enqueue on ingest/export):
  Start Django with::
    CHANNEL_LAYER_IN_MEMORY=1 CELERY_TASK_ALWAYS_EAGER=1 \\
    python manage.py runserver 127.0.0.1:8000
  Or use Docker Compose (api + redis + celery). Demo login after ``seed_demo``::
    engineer@testogauge.local / demo12345

Options:
  --json-out PATH   Write JSON report (default: tests/e2e/out/report.json)
  --only a,b,c      Comma-separated suite names (frontend,backend,auth,...)
  --verbose         Same as E2E_VERBOSE=1
  --debug           Same as E2E_DEBUG=1
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

# Repo root (parent of tests/)
_ROOT = Path(__file__).resolve().parents[2]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

try:
    from dotenv import load_dotenv

    load_dotenv(_ROOT / ".env")
    load_dotenv(_ROOT / "backend" / ".env")
except ImportError:
    pass

from tests.e2e.client import ApiClient
from tests.e2e.config import E2EConfig
from tests.e2e.helpers import E2EContext
from tests.e2e.report import ReportCollector

SUITES = [
    ("frontend", "tests.e2e.test_frontend", "run_suite"),
    ("backend", "tests.e2e.test_backend", "run_suite"),
    ("auth", "tests.e2e.test_auth", "run_suite"),
    ("projects", "tests.e2e.test_projects", "run_suite"),
    ("devices", "tests.e2e.test_devices", "run_suite"),
    ("ingest", "tests.e2e.test_ingest", "run_suite"),
    ("alerts", "tests.e2e.test_alerts", "run_suite"),
    ("reports", "tests.e2e.test_reports", "run_suite"),
    ("dashboard", "tests.e2e.test_dashboard", "run_suite"),
    ("ai", "tests.e2e.test_ai", "run_suite"),
]


def main() -> int:
    p = argparse.ArgumentParser(description="TESTOGAUGE E2E tests")
    p.add_argument(
        "--json-out",
        default=os.environ.get("E2E_JSON_OUT", str(_ROOT / "tests" / "e2e" / "out" / "report.json")),
    )
    p.add_argument("--only", default="", help="Comma-separated suite keys")
    p.add_argument("--verbose", action="store_true")
    p.add_argument("--debug", action="store_true")
    args = p.parse_args()

    if args.verbose:
        os.environ["E2E_VERBOSE"] = "1"
    if args.debug:
        os.environ["E2E_DEBUG"] = "1"

    cfg = E2EConfig.from_env()
    client = ApiClient(cfg)
    ctx = E2EContext(config=cfg, client=client)
    rep = ReportCollector()

    only = {x.strip().lower() for x in args.only.split(",") if x.strip()}

    for key, modname, fnname in SUITES:
        if only and key not in only:
            continue
        mod = __import__(modname, fromlist=[fnname])
        run_suite = getattr(mod, fnname)
        if cfg.verbose:
            print(f"--- suite: {key} ---", flush=True)
        for tr in run_suite(ctx):
            rep.add(tr)

    rep.print_console()
    rep.write_json(Path(args.json_out))
    s = rep.summary()
    return 0 if s["failed"] == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
