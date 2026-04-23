"""Environment-driven configuration for E2E runs."""

from __future__ import annotations

import os
import uuid
from dataclasses import dataclass


def _truthy(name: str, default: str = "0") -> bool:
    return os.environ.get(name, default).strip().lower() in ("1", "true", "yes", "on")


@dataclass
class E2EConfig:
    frontend_url: str
    backend_url: str
    test_user_email: str
    test_user_password: str
    test_device_serial: str
    allow_creation: bool
    allow_mutation: bool
    ai_enabled: bool
    request_timeout_s: float
    max_retries: int
    retry_backoff_s: float
    poll_interval_s: float
    poll_max_wait_s: float
    verbose: bool
    debug: bool

    @classmethod
    def from_env(cls) -> E2EConfig:
        base_serial = os.environ.get("TEST_DEVICE_SERIAL", "TG-E2E-DEVICE").strip()
        unique = f"{base_serial}-{uuid.uuid4().hex[:8]}"
        return cls(
            frontend_url=os.environ.get("FRONTEND_URL", "http://127.0.0.1:3000").rstrip("/"),
            backend_url=os.environ.get("BACKEND_URL", "http://127.0.0.1:8000").rstrip("/"),
            test_user_email=os.environ.get("TEST_USER_EMAIL", "").strip(),
            test_user_password=os.environ.get("TEST_USER_PASSWORD", "").strip(),
            test_device_serial=unique,
            allow_creation=_truthy("TEST_ALLOW_CREATION", "1"),
            allow_mutation=_truthy("TEST_ALLOW_MUTATION", "1"),
            ai_enabled=_truthy("TEST_AI_ENABLED", "0"),
            request_timeout_s=float(os.environ.get("E2E_TIMEOUT_S", "30")),
            max_retries=int(os.environ.get("E2E_MAX_RETRIES", "3")),
            retry_backoff_s=float(os.environ.get("E2E_RETRY_BACKOFF_S", "0.75")),
            poll_interval_s=float(os.environ.get("E2E_POLL_INTERVAL_S", "0.5")),
            poll_max_wait_s=float(os.environ.get("E2E_POLL_MAX_WAIT_S", "60")),
            verbose=_truthy("E2E_VERBOSE", "0"),
            debug=_truthy("E2E_DEBUG", "0"),
        )

    def validate_credentials(self) -> str | None:
        if not self.test_user_email or not self.test_user_password:
            return "TEST_USER_EMAIL and TEST_USER_PASSWORD must be set for authenticated flows."
        return None
