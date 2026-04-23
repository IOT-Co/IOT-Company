"""Structured test results and JSON reporting."""

from __future__ import annotations

import json
import time
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


@dataclass
class TestResult:
    suite: str
    name: str
    passed: bool
    skipped: bool = False
    duration_s: float = 0.0
    message: str = ""
    detail: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class ReportCollector:
    def __init__(self) -> None:
        self.results: list[TestResult] = []
        self.started = time.perf_counter()

    def add(self, r: TestResult) -> None:
        self.results.append(r)

    def summary(self) -> dict[str, Any]:
        total = len(self.results)
        passed = sum(1 for r in self.results if r.passed and not r.skipped)
        failed = sum(1 for r in self.results if not r.passed and not r.skipped)
        skipped = sum(1 for r in self.results if r.skipped)
        return {
            "total": total,
            "passed": passed,
            "failed": failed,
            "skipped": skipped,
            "duration_s": round(time.perf_counter() - self.started, 3),
        }

    def failures(self) -> list[dict[str, Any]]:
        return [r.to_dict() for r in self.results if not r.passed and not r.skipped]

    def write_json(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "results": [r.to_dict() for r in self.results],
            "failures": self.failures(),
            "summary": self.summary(),
        }
        path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    def print_console(self) -> None:
        for r in self.results:
            if r.skipped:
                tag = "SKIP"
            elif r.passed:
                tag = "PASS"
            else:
                tag = "FAIL"
            extra = f" — {r.message}" if r.message else ""
            print(f"[{tag}] {r.suite}.{r.name}{extra}")
        s = self.summary()
        print(
            f"\nSummary: {s['passed']} passed, {s['failed']} failed, {s['skipped']} skipped "
            f"({s['duration_s']}s)"
        )
