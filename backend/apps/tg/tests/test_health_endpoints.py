"""Liveness and readiness endpoints (no auth)."""

from __future__ import annotations

from django.test import TestCase
from rest_framework.test import APIClient


class HealthEndpointTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_health_returns_ok(self):
        r = self.client.get("/api/health/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json(), {"status": "ok"})

    def test_ready_returns_ok_when_db_up(self):
        r = self.client.get("/api/ready/")
        self.assertEqual(r.status_code, 200)
        data = r.json()
        self.assertEqual(data.get("status"), "ready")
        self.assertEqual(data.get("checks", {}).get("database"), "ok")
