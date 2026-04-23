"""HTTP API client with JWT, retries, and JSON helpers (stdlib only)."""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Any

from tests.e2e.config import E2EConfig


@dataclass
class ApiResponse:
    status_code: int
    body: Any
    raw_text: str
    url: str

    @property
    def ok(self) -> bool:
        return 200 <= self.status_code < 300


class ApiClient:
    def __init__(self, config: E2EConfig) -> None:
        self.config = config
        self.access_token: str | None = None
        self.refresh_token: str | None = None

    def set_tokens(self, access: str | None, refresh: str | None = None) -> None:
        self.access_token = access
        self.refresh_token = refresh

    def _url(self, path: str) -> str:
        if path.startswith("http"):
            return path
        p = path if path.startswith("/") else f"/{path}"
        return f"{self.config.backend_url}{p}"

    def request(
        self,
        method: str,
        path: str,
        *,
        json_body: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        auth: bool = True,
        device_key: str | None = None,
    ) -> ApiResponse:
        last_exc: BaseException | None = None
        for attempt in range(self.config.max_retries + 1):
            try:
                return self._request_once(
                    method,
                    path,
                    json_body=json_body,
                    headers=headers,
                    auth=auth,
                    device_key=device_key,
                )
            except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as e:
                last_exc = e
                if attempt >= self.config.max_retries:
                    raise
                time.sleep(self.config.retry_backoff_s * (attempt + 1))
        raise RuntimeError(str(last_exc))

    def _request_once(
        self,
        method: str,
        path: str,
        *,
        json_body: dict[str, Any] | None,
        headers: dict[str, str] | None,
        auth: bool,
        device_key: str | None,
    ) -> ApiResponse:
        url = self._url(path)
        hdrs: dict[str, str] = {"Accept": "application/json"}
        data: bytes | None = None
        if json_body is not None:
            data = json.dumps(json_body).encode("utf-8")
            hdrs["Content-Type"] = "application/json"
        if auth and self.access_token:
            hdrs["Authorization"] = f"Bearer {self.access_token}"
        if device_key:
            hdrs["X-Device-Key"] = device_key
        if headers:
            hdrs.update(headers)

        req = urllib.request.Request(url, data=data, headers=hdrs, method=method.upper())
        try:
            with urllib.request.urlopen(req, timeout=self.config.request_timeout_s) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
                code = resp.getcode() or 200
        except urllib.error.HTTPError as e:
            raw = e.read().decode("utf-8", errors="replace")
            code = e.code

        if self.config.debug:
            print(f"[debug] {method} {url} -> {code}\n{raw[:2000]}")

        body: Any
        if not raw.strip():
            body = None
        else:
            try:
                body = json.loads(raw)
            except json.JSONDecodeError:
                body = raw

        return ApiResponse(status_code=code, body=body, raw_text=raw, url=url)
