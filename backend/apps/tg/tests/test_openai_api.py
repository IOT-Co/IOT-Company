"""
Tests for OpenAI-backed AI endpoints and helpers.

Uses unittest.mock — no real OpenAI API calls.
"""
from __future__ import annotations

from unittest.mock import patch

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from django.utils import timezone as tz

from apps.tg.models import Alert, AssistantQueryLog, Company, Device, DeviceType, Project, TelemetryReading, User
from apps.tg.services.openai_service import ChatOutcome, chat_text, get_client, reset_client_for_tests


class OpenAiServiceUnitTests(TestCase):
    @override_settings(OPENAI_API_KEY="")
    def test_get_client_returns_none_without_key(self):
        reset_client_for_tests()
        self.assertIsNone(get_client())

    @override_settings(OPENAI_API_KEY="")
    def test_chat_text_missing_key_outcome(self):
        reset_client_for_tests()
        out = chat_text("sys", "user", feature="test_feature")
        self.assertFalse(out.ok)
        self.assertEqual(out.kind, "missing_key")
        self.assertIsNone(out.text)


@override_settings(OPENAI_API_KEY="sk-test-dummy-key-for-mock-paths-only")
class OpenAiApiMockedIntegrationTests(TestCase):
    """Hit /api/ai/* with OpenAI layer mocked to stable ChatOutcome objects."""

    def setUp(self):
        reset_client_for_tests()
        self.company = Company.objects.create(name="OpenAI Test Co")
        self.user = User.objects.create_user(
            "openai-tester@example.com",
            "password123",
            company=self.company,
            role="engineer",
        )
        self.viewer = User.objects.create_user(
            "viewer@example.com",
            "password123",
            company=self.company,
            role="viewer",
        )
        self.project = Project.objects.create(company=self.company, name="Test Project")
        self.device_type = DeviceType.objects.create(slug="openai-test-dt", name="OpenAI Test DT")
        self.device = Device.objects.create(
            serial_number="OPENAI-DEV-1",
            device_type=self.device_type,
            project=self.project,
            onboarding_state="registered",
        )
        self.alert = Alert.objects.create(
            company=self.company,
            project=self.project,
            severity="warning",
            title="Pressure high",
            message="Threshold breach",
            measurement_key="pressure",
            actual_value=12.5,
            threshold_value=10.0,
        )
        TelemetryReading.objects.create(
            device=self.device,
            timestamp=tz.now(),
            measurements={"pressure": 10.5},
        )
        self.client = APIClient()

    def tearDown(self):
        reset_client_for_tests()

    @patch(
        "apps.tg.services.ai_summary_service.chat_text_validated",
        return_value=ChatOutcome(
            ok=True,
            kind="success",
            text="Readings suggest stable pressure across the period.",
            usage={"prompt_tokens": 100, "completion_tokens": 50},
        ),
    )
    def test_ai_summary_generate_returns_summary_and_logs(self, _mock_chat):
        self.client.force_authenticate(self.user)
        r = self.client.post(
            "/api/ai/summaries/generate/",
            {
                "scope": "project",
                "project_id": self.project.id,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
                "persist": False,
            },
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data.get("error"), None)
        self.assertIsNotNone(r.data.get("summary"))
        self.assertIn("stable pressure", r.data["summary"])
        self.assertTrue(
            AssistantQueryLog.objects.filter(
                user=self.user, feature="summary", had_error=False
            ).exists()
        )

    @patch(
        "apps.tg.services.ai_alert_service.chat_text_validated",
        return_value=ChatOutcome(
            ok=True,
            kind="success",
            text="Triggered because measured pressure exceeded the warning threshold.",
            usage={"prompt_tokens": 80, "completion_tokens": 40},
        ),
    )
    def test_ai_alert_explain_returns_explanation(self, _mock_chat):
        self.client.force_authenticate(self.user)
        r = self.client.post(
            f"/api/ai/alerts/{self.alert.id}/explain/",
            {},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("error"))
        self.assertIsNotNone(r.data.get("explanation"))
        self.assertIn("threshold", r.data["explanation"].lower())

    @patch(
        "apps.tg.services.ai_report_service.chat_json_validated",
        return_value=ChatOutcome(
            ok=True,
            kind="success",
            data={
                "executive_summary": "Program within normal operating envelope.",
                "notable_observations": ["No critical alerts."],
                "alerts_and_deviations": "Minor warnings only.",
                "operational_concerns": ["Battery on one logger low."],
                "recommended_follow_up": ["Schedule field visit."],
            },
            usage={"prompt_tokens": 200, "completion_tokens": 120},
        ),
    )
    def test_ai_report_draft_returns_structured_sections(self, _mock_chat):
        self.client.force_authenticate(self.user)
        r = self.client.post(
            "/api/ai/reports/draft/",
            {
                "project_id": self.project.id,
                "date_from": "2026-01-01T00:00:00Z",
                "date_to": "2026-01-31T23:59:59Z",
                "use_premium_model": False,
            },
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("error"))
        self.assertEqual(
            r.data.get("executive_summary"),
            "Program within normal operating envelope.",
        )
        self.assertEqual(r.data.get("notable_observations"), ["No critical alerts."])
        self.assertIn("Minor warnings", r.data.get("alerts_and_deviations", ""))

    @patch(
        "apps.tg.services.ai_assistant_service.chat_text",
        return_value=ChatOutcome(
            ok=True,
            kind="success",
            text="There are 0 open alerts in the selected project scope per backend data.",
            usage={"prompt_tokens": 60, "completion_tokens": 30},
        ),
    )
    def test_ai_assistant_returns_llm_answer_and_model(self, _mock_chat):
        self.client.force_authenticate(self.user)
        r = self.client.post(
            "/api/ai/assistant/query/",
            {
                "question": "How many open alerts?",
                "project": self.project.id,
            },
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("open alerts", r.data["answer"].lower())
        self.assertIsNotNone(r.data.get("model"))
        self.assertEqual(r.data.get("context_scope"), "project")

    @patch(
        "apps.tg.services.ai_summary_service.chat_text_validated",
        return_value=ChatOutcome(
            ok=False,
            kind="api_error",
            error_message="Upstream rate limited.",
        ),
    )
    def test_ai_summary_api_error_returns_safe_body(self, _mock_chat):
        self.client.force_authenticate(self.user)
        r = self.client.post(
            "/api/ai/summaries/generate/",
            {
                "scope": "project",
                "project_id": self.project.id,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
                "persist": False,
            },
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("summary"))
        self.assertIn("error", r.data)

    def test_ai_report_draft_forbidden_for_viewer(self):
        self.client.force_authenticate(self.viewer)
        r = self.client.post(
            "/api/ai/reports/draft/",
            {"project_id": self.project.id},
            format="json",
        )
        self.assertEqual(r.status_code, 403)

    @patch(
        "apps.tg.services.ai_readings_analyze.chat_json",
        return_value=ChatOutcome(
            ok=True,
            kind="success",
            data={
                "summary": "Stable readings. No anomalies detected.",
                "anomalies": [],
                "recommendations": ["Continue monitoring."],
                "battery_ok": True,
                "signal_ok": True,
            },
            usage={"prompt_tokens": 120, "completion_tokens": 60},
        ),
    )
    def test_ai_analyze_returns_analysis_and_logs(self, _mock_chat):
        self.client.force_authenticate(self.user)
        r = self.client.post(
            "/api/ai/analyze/",
            {"device_id": self.device.id, "limit": 10},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("error"))
        self.assertIsNotNone(r.data.get("analysis"))
        self.assertIn("Stable readings", r.data["analysis"]["summary"])
        self.assertGreaterEqual(r.data.get("readings_used", 0), 1)
        self.assertTrue(
            AssistantQueryLog.objects.filter(
                user=self.user, feature="analyze", had_error=False
            ).exists()
        )

    @patch(
        "apps.tg.services.ai_readings_analyze.chat_json",
        return_value=ChatOutcome(
            ok=False,
            kind="api_error",
            error_message="Upstream unavailable.",
        ),
    )
    def test_ai_analyze_openai_error_returns_safe_body(self, _mock_chat):
        self.client.force_authenticate(self.user)
        r = self.client.post(
            "/api/ai/analyze/",
            {"device_id": self.device.id},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("analysis"))
        self.assertIsNotNone(r.data.get("error"))
        self.assertTrue(
            AssistantQueryLog.objects.filter(
                user=self.user, feature="analyze", had_error=True
            ).exists()
        )


class ChatJsonTokenAggregationTests(TestCase):
    """chat_json repair path must aggregate both calls' tokens."""

    @override_settings(OPENAI_API_KEY="sk-test-dummy")
    def test_repair_path_sums_tokens(self):
        """When first parse fails and repair succeeds, usage = sum of both calls."""
        from apps.tg.services.openai_service import chat_json, reset_client_for_tests

        reset_client_for_tests()

        call_count = 0

        def fake_chat_text(system, user, **kwargs):
            nonlocal call_count
            call_count += 1
            if call_count == 1:
                # First call: valid text but not JSON
                return ChatOutcome(
                    ok=True,
                    kind="success",
                    text="not json at all",
                    usage={"prompt_tokens": 10, "completion_tokens": 5, "total_tokens": 15},
                )
            # Repair call: valid JSON
            return ChatOutcome(
                ok=True,
                kind="success",
                text='{"key": "value"}',
                usage={"prompt_tokens": 20, "completion_tokens": 8, "total_tokens": 28},
            )

        with patch("apps.tg.services.openai_service.chat_text", side_effect=fake_chat_text):
            out = chat_json("sys", "user", schema_description='{"key": "string"}', feature="test")

        self.assertTrue(out.ok)
        self.assertEqual(out.kind, "success")
        self.assertEqual(out.data, {"key": "value"})
        self.assertEqual(call_count, 2)
        # Tokens must be the sum of both calls
        self.assertEqual(out.usage["prompt_tokens"], 30)
        self.assertEqual(out.usage["completion_tokens"], 13)
        self.assertEqual(out.usage["total_tokens"], 43)

    @override_settings(OPENAI_API_KEY="sk-test-dummy")
    def test_repair_path_bad_json_sums_tokens(self):
        """When both calls return non-JSON, bad_json outcome still aggregates tokens."""
        from apps.tg.services.openai_service import chat_json, reset_client_for_tests

        reset_client_for_tests()

        call_count = 0

        def fake_chat_text(system, user, **kwargs):
            nonlocal call_count
            call_count += 1
            return ChatOutcome(
                ok=True,
                kind="success",
                text="still not json",
                usage={"prompt_tokens": 10, "completion_tokens": 5, "total_tokens": 15},
            )

        with patch("apps.tg.services.openai_service.chat_text", side_effect=fake_chat_text):
            out = chat_json("sys", "user", schema_description='{"key": "string"}', feature="test")

        self.assertFalse(out.ok)
        self.assertEqual(out.kind, "bad_json")
        self.assertEqual(call_count, 2)
        self.assertEqual(out.usage["prompt_tokens"], 20)
        self.assertEqual(out.usage["total_tokens"], 30)
