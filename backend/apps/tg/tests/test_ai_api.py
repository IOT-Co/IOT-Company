"""API tests for /api/ai/* (OpenAI paths mocked or key cleared)."""
from __future__ import annotations

from django.test import TestCase, override_settings
from rest_framework.response import Response
from rest_framework.test import APIClient

from django.utils import timezone as tz

from apps.tg.models import Alert, Company, Device, DeviceType, Project, TelemetryReading, User
from apps.tg.services.openai_service import reset_client_for_tests


class AiApiTests(TestCase):
    client: APIClient

    def setUp(self):
        reset_client_for_tests()
        self.c1 = Company.objects.create(name="CoA")
        self.c2 = Company.objects.create(name="CoB")
        self.user = User.objects.create_user(
            "eng@a.test",
            "secret",
            company=self.c1,
            role="engineer",
        )
        self.other = User.objects.create_user(
            "eng@b.test",
            "secret",
            company=self.c2,
            role="engineer",
        )
        self.project = Project.objects.create(company=self.c1, name="P1")
        self.dt = DeviceType.objects.create(slug="ai-api-dt", name="AI API DT")
        self.device = Device.objects.create(
            serial_number="AI-API-DEV-1",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.alert = Alert.objects.create(
            company=self.c1,
            project=self.project,
            severity="warning",
            title="Test threshold",
            message="m",
        )
        self.client = APIClient()

    def tearDown(self):
        reset_client_for_tests()

    def _post_json(self, path: str, data: dict | None = None) -> Response:
        resp = self.client.post(path, data or {}, format="json")
        self.assertIsInstance(resp, Response)
        return resp

    @override_settings(OPENAI_API_KEY="")
    def test_ai_summary_returns_safe_body_without_key(self):
        self.client.force_authenticate(self.user)
        r = self._post_json(
            "/api/ai/summaries/generate/",
            {
                "scope": "project",
                "project_id": self.project.pk,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
                "persist": False,
            },
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("summary"))
        self.assertIn("error", r.data)
        self.assertTrue(r.data.get("error"))

    def test_alert_explain_forbidden_wrong_company(self):
        self.client.force_authenticate(self.other)
        r = self._post_json(f"/api/ai/alerts/{self.alert.pk}/explain/", {})
        self.assertEqual(r.status_code, 403)

    @override_settings(OPENAI_API_KEY="")
    def test_assistant_falls_back_without_key(self):
        self.client.force_authenticate(self.user)
        r = self._post_json(
            "/api/ai/assistant/query/",
            {"question": "How many open alerts?", "project": self.project.pk},
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("answer", r.data)
        self.assertIsNotNone(r.data["answer"])

    @override_settings(OPENAI_API_KEY="")
    def test_ai_analyze_returns_error_without_openai_key(self):
        TelemetryReading.objects.create(
            device=self.device,
            timestamp=tz.now(),
            measurements={"pressure": 100.0},
        )
        self.client.force_authenticate(self.user)
        r = self._post_json("/api/ai/analyze/", {"device_id": self.device.pk})
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("analysis"))
        self.assertIsNotNone(r.data.get("error"))
        self.assertIn("key", (r.data.get("error") or "").lower())

    def test_ai_analyze_forbidden_wrong_company(self):
        self.client.force_authenticate(self.other)
        r = self._post_json("/api/ai/analyze/", {"device_id": self.device.pk})
        self.assertEqual(r.status_code, 403)

    def test_ai_analyze_requires_integer_device_id(self):
        self.client.force_authenticate(self.user)
        r = self._post_json("/api/ai/analyze/", {"device_id": "not-an-int"})
        self.assertEqual(r.status_code, 400)
        self.assertIn("device_id", str(r.data))
