"""
Comprehensive AI feature tests — all OpenAI calls are mocked so the suite
runs offline and in CI without a real API key.

Covers:
  - /api/ai/assistant/query/       — AI assistant
  - /api/ai/summaries/generate/    — AI summary
  - /api/ai/alerts/<pk>/explain/   — AI alert explain
  - /api/ai/reports/draft/         — AI report draft
  - /api/ai/analyze/               — AI analyze readings (narrative)
  - /api/ai/analyze-structured/    — AI analyze structured JSON
  - /api/telemetry-uploads/        — CSV upload + async analysis
  - Auth guard: all endpoints return 401 without a token
  - Cross-tenant isolation: other-company users get 403
"""
from __future__ import annotations

import io
import json
from unittest.mock import MagicMock, patch

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.tg.models import Alert, Company, Device, DeviceType, Project, User
from apps.tg.services.openai_service import reset_client_for_tests

MOCK_CHAT_RESPONSE = {
    "choices": [{"message": {"content": "Mock AI response."}}],
    "model": "gpt-4o-mini",
    "usage": {"prompt_tokens": 10, "completion_tokens": 20, "total_tokens": 30},
}

MOCK_STRUCTURED_JSON = json.dumps(
    {
        "summary": "Mock structured summary.",
        "data_quality": {"status": "good", "notes": "ok"},
        "statistics": [],
        "anomalies": [],
        "alerts": [],
        "trends": [],
        "recommendations": ["Check device."],
        "limitations": [],
        "error": None,
    }
)


def _make_openai_mock(content: str = "Mock AI response.") -> MagicMock:
    """Return a fake OpenAI chat completions create response."""
    msg = MagicMock()
    msg.content = content
    choice = MagicMock()
    choice.message = msg
    resp = MagicMock()
    resp.choices = [choice]
    resp.model = "gpt-4o-mini"
    resp.usage = MagicMock(prompt_tokens=10, completion_tokens=20, total_tokens=30)
    return resp


class AiFeatureAuthTests(TestCase):
    """All AI endpoints must return 401 when no token is provided."""

    def setUp(self):
        reset_client_for_tests()
        self.c = Company.objects.create(name="AuthTestCo")
        self.project = Project.objects.create(company=self.c, name="AuthProj")
        self.dt = DeviceType.objects.create(slug="auth-dt", name="Auth DT")
        self.device = Device.objects.create(
            serial_number="AUTH-DEV-1",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.alert = Alert.objects.create(
            company=self.c,
            project=self.project,
            severity="warning",
            title="Auth Alert",
            message="msg",
        )
        self.client = APIClient()

    def tearDown(self):
        reset_client_for_tests()

    def test_ai_assistant_requires_auth(self):
        r = self.client.post(
            "/api/ai/assistant/query/",
            {"question": "hello"},
            format="json",
        )
        self.assertEqual(r.status_code, 401)

    def test_ai_summary_requires_auth(self):
        r = self.client.post(
            "/api/ai/summaries/generate/",
            {
                "scope": "project",
                "project_id": self.project.pk,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
            },
            format="json",
        )
        self.assertEqual(r.status_code, 401)

    def test_ai_alert_explain_requires_auth(self):
        r = self.client.post(f"/api/ai/alerts/{self.alert.pk}/explain/", {}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_ai_report_draft_requires_auth(self):
        r = self.client.post(
            "/api/ai/reports/draft/",
            {
                "scope": "project",
                "project_id": self.project.pk,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
            },
            format="json",
        )
        self.assertEqual(r.status_code, 401)

    def test_ai_analyze_requires_auth(self):
        r = self.client.post(
            "/api/ai/analyze/",
            {"device_id": self.device.pk},
            format="json",
        )
        self.assertEqual(r.status_code, 401)

    def test_ai_analyze_structured_requires_auth(self):
        r = self.client.post(
            "/api/ai/analyze-structured/",
            {"device_id": self.device.pk},
            format="json",
        )
        self.assertEqual(r.status_code, 401)

    def test_csv_upload_requires_auth(self):
        csv_bytes = b"ts,val\n2026-01-01,1.0\n"
        r = self.client.post(
            "/api/telemetry-uploads/",
            {"file": io.BytesIO(csv_bytes)},
            format="multipart",
        )
        self.assertEqual(r.status_code, 401)


class AiFeatureTenantIsolationTests(TestCase):
    """Cross-tenant users must not be able to access another company's AI resources."""

    def setUp(self):
        reset_client_for_tests()
        self.c1 = Company.objects.create(name="TenantA")
        self.c2 = Company.objects.create(name="TenantB")
        self.user_a = User.objects.create_user("a@tenant.test", "pw", company=self.c1, role="engineer")
        self.user_b = User.objects.create_user("b@tenant.test", "pw", company=self.c2, role="engineer")
        self.project = Project.objects.create(company=self.c1, name="Proj A")
        self.dt = DeviceType.objects.create(slug="tenant-dt", name="Tenant DT")
        self.device = Device.objects.create(
            serial_number="TENANT-DEV-1",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.alert = Alert.objects.create(
            company=self.c1,
            project=self.project,
            severity="critical",
            title="Tenant Alert",
            message="x",
        )
        self.client = APIClient()

    def tearDown(self):
        reset_client_for_tests()

    def test_analyze_forbidden_for_other_tenant(self):
        self.client.force_authenticate(self.user_b)
        r = self.client.post(
            "/api/ai/analyze/",
            {"device_id": self.device.pk},
            format="json",
        )
        self.assertEqual(r.status_code, 403)

    def test_analyze_structured_forbidden_for_other_tenant(self):
        self.client.force_authenticate(self.user_b)
        r = self.client.post(
            "/api/ai/analyze-structured/",
            {"device_id": self.device.pk},
            format="json",
        )
        self.assertEqual(r.status_code, 403)

    def test_alert_explain_forbidden_for_other_tenant(self):
        self.client.force_authenticate(self.user_b)
        r = self.client.post(
            f"/api/ai/alerts/{self.alert.pk}/explain/",
            {},
            format="json",
        )
        self.assertEqual(r.status_code, 403)


class AiAssistantTests(TestCase):
    """Tests for POST /api/ai/assistant/query/"""

    def setUp(self):
        reset_client_for_tests()
        self.c = Company.objects.create(name="AssistCo")
        self.user = User.objects.create_user("u@assist.test", "pw", company=self.c, role="engineer")
        self.project = Project.objects.create(company=self.c, name="AssistProj")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def tearDown(self):
        reset_client_for_tests()

    def test_missing_question_returns_400(self):
        r = self.client.post("/api/ai/assistant/query/", {}, format="json")
        self.assertEqual(r.status_code, 400)

    @override_settings(OPENAI_API_KEY="")
    def test_no_key_returns_fallback_answer(self):
        r = self.client.post(
            "/api/ai/assistant/query/",
            {"question": "How many alerts?"},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("answer", r.data)
        self.assertIsNotNone(r.data["answer"])

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_with_mock_openai_returns_answer(self):
        mock_resp = _make_openai_mock("You have 0 critical alerts.")
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                "/api/ai/assistant/query/",
                {"question": "How many critical alerts?", "project": self.project.pk},
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        self.assertIn("answer", r.data)
        self.assertEqual(r.data.get("model"), "gpt-4o-mini")

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_assistant_query_without_project(self):
        """question without project_id should still return 200."""
        mock_resp = _make_openai_mock("General answer.")
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                "/api/ai/assistant/query/",
                {"question": "What is the system status?"},
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        self.assertIn("answer", r.data)


class AiSummaryTests(TestCase):
    """Tests for POST /api/ai/summaries/generate/"""

    def setUp(self):
        reset_client_for_tests()
        self.c = Company.objects.create(name="SummaryCo")
        self.user = User.objects.create_user("s@sum.test", "pw", company=self.c, role="engineer")
        self.project = Project.objects.create(company=self.c, name="SummaryProj")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def tearDown(self):
        reset_client_for_tests()

    def test_missing_required_fields_returns_400(self):
        r = self.client.post("/api/ai/summaries/generate/", {}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_invalid_scope_returns_400(self):
        r = self.client.post(
            "/api/ai/summaries/generate/",
            {
                "scope": "invalid_scope",
                "project_id": self.project.pk,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
            },
            format="json",
        )
        self.assertEqual(r.status_code, 400)

    @override_settings(OPENAI_API_KEY="")
    def test_no_key_returns_error_in_body(self):
        r = self.client.post(
            "/api/ai/summaries/generate/",
            {
                "scope": "project",
                "project_id": self.project.pk,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
            },
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("summary"))
        self.assertTrue(r.data.get("error"))

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_with_mock_openai_returns_summary(self):
        mock_resp = _make_openai_mock("Mock project summary.")
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                "/api/ai/summaries/generate/",
                {
                    "scope": "project",
                    "project_id": self.project.pk,
                    "start_date": "2026-01-01",
                    "end_date": "2026-01-31",
                },
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        self.assertIn("summary", r.data)
        self.assertIsNotNone(r.data.get("summary"))

    def test_invalid_project_id_returns_400(self):
        r = self.client.post(
            "/api/ai/summaries/generate/",
            {
                "scope": "project",
                "project_id": 999999,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
            },
            format="json",
        )
        self.assertEqual(r.status_code, 400)


class AiAlertExplainTests(TestCase):
    """Tests for POST /api/ai/alerts/<pk>/explain/"""

    def setUp(self):
        reset_client_for_tests()
        self.c = Company.objects.create(name="AlertCo")
        self.user = User.objects.create_user("a@alert.test", "pw", company=self.c, role="engineer")
        self.project = Project.objects.create(company=self.c, name="AlertProj")
        self.alert = Alert.objects.create(
            company=self.c,
            project=self.project,
            severity="critical",
            title="High Temperature",
            message="Sensor exceeded threshold",
        )
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def tearDown(self):
        reset_client_for_tests()

    def test_nonexistent_alert_returns_404(self):
        r = self.client.post("/api/ai/alerts/999999/explain/", {}, format="json")
        self.assertEqual(r.status_code, 404)

    @override_settings(OPENAI_API_KEY="")
    def test_no_key_returns_fallback_explanation(self):
        r = self.client.post(
            f"/api/ai/alerts/{self.alert.pk}/explain/",
            {},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("explanation", r.data)

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_with_mock_openai_returns_explanation(self):
        mock_resp = _make_openai_mock("The alert was triggered because temperature exceeded 25°C.")
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                f"/api/ai/alerts/{self.alert.pk}/explain/",
                {},
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        self.assertIn("explanation", r.data)
        self.assertIsNotNone(r.data["explanation"])


class AiReportDraftTests(TestCase):
    """Tests for POST /api/ai/reports/draft/"""

    def setUp(self):
        reset_client_for_tests()
        self.c = Company.objects.create(name="ReportCo")
        self.user = User.objects.create_user("r@report.test", "pw", company=self.c, role="engineer")
        self.project = Project.objects.create(company=self.c, name="ReportProj")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def tearDown(self):
        reset_client_for_tests()

    def test_missing_fields_returns_400(self):
        r = self.client.post("/api/ai/reports/draft/", {}, format="json")
        self.assertEqual(r.status_code, 400)

    @override_settings(OPENAI_API_KEY="")
    def test_no_key_returns_safe_response(self):
        r = self.client.post(
            "/api/ai/reports/draft/",
            {
                "scope": "project",
                "project_id": self.project.pk,
                "start_date": "2026-01-01",
                "end_date": "2026-01-31",
            },
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("error", r.data)

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_non_json_mock_returns_error(self):
        """When the model returns plain text (not JSON), chat_json produces a bad_json error."""
        mock_resp = _make_openai_mock("Executive summary: all systems nominal.")
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                "/api/ai/reports/draft/",
                {
                    "project_id": self.project.pk,
                },
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        self.assertIsNotNone(r.data.get("error"))
        self.assertEqual(r.data.get("executive_summary"), "")

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_with_valid_json_mock_returns_structured_report(self):
        """When the model returns valid JSON, report draft surfaces all structured sections."""
        valid_json = json.dumps({
            "executive_summary": "All systems within normal parameters.",
            "notable_observations": ["No critical alerts during period."],
            "alerts_and_deviations": "One minor warning resolved.",
            "operational_concerns": [],
            "recommended_follow_up": ["Schedule quarterly calibration."],
        })
        mock_resp = _make_openai_mock(valid_json)
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                "/api/ai/reports/draft/",
                {
                    "project_id": self.project.pk,
                },
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("error"))
        self.assertEqual(r.data.get("executive_summary"), "All systems within normal parameters.")
        self.assertIn("No critical alerts during period.", r.data.get("notable_observations", []))
        self.assertEqual(r.data.get("operational_concerns"), [])
        self.assertIn("Schedule quarterly calibration.", r.data.get("recommended_follow_up", []))


class AiAnalyzeReadingsTests(TestCase):
    """Tests for POST /api/ai/analyze/ (narrative) and /api/ai/analyze-structured/"""

    def setUp(self):
        reset_client_for_tests()
        self.c = Company.objects.create(name="AnalyzeCo")
        self.user = User.objects.create_user("az@analyze.test", "pw", company=self.c, role="engineer")
        self.project = Project.objects.create(company=self.c, name="AnalyzeProj")
        self.dt = DeviceType.objects.create(slug="analyze-dt", name="Analyze DT")
        self.device = Device.objects.create(
            serial_number="ANALYZE-DEV-1",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def tearDown(self):
        reset_client_for_tests()

    def test_analyze_missing_device_id_returns_400(self):
        r = self.client.post("/api/ai/analyze/", {}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("device_id", str(r.data))

    def test_analyze_non_integer_device_id_returns_400(self):
        r = self.client.post("/api/ai/analyze/", {"device_id": "abc"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_analyze_nonexistent_device_returns_404(self):
        r = self.client.post("/api/ai/analyze/", {"device_id": 999999}, format="json")
        self.assertEqual(r.status_code, 404)

    @override_settings(OPENAI_API_KEY="")
    def test_analyze_no_key_returns_error_field(self):
        r = self.client.post(
            "/api/ai/analyze/",
            {"device_id": self.device.pk},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data.get("analysis"))
        self.assertIsNotNone(r.data.get("error"))

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_analyze_with_mock_returns_analysis(self):
        mock_resp = _make_openai_mock("1) Anomalies: none. 2) Summary: device stable.")
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                "/api/ai/analyze/",
                {"device_id": self.device.pk, "limit": 10},
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        self.assertIn("analysis", r.data)

    def test_analyze_structured_missing_device_id_returns_400(self):
        r = self.client.post("/api/ai/analyze-structured/", {}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_analyze_structured_nonexistent_device_returns_404(self):
        r = self.client.post("/api/ai/analyze-structured/", {"device_id": 999999}, format="json")
        self.assertEqual(r.status_code, 404)

    @override_settings(OPENAI_API_KEY="")
    def test_analyze_structured_no_key_returns_error(self):
        r = self.client.post(
            "/api/ai/analyze-structured/",
            {"device_id": self.device.pk},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        # structured endpoint always returns a dict; error field populated when key missing
        self.assertIn("error", r.data)

    @override_settings(OPENAI_API_KEY="sk-fake-key")
    def test_analyze_structured_with_mock_returns_structured(self):
        mock_resp = _make_openai_mock(MOCK_STRUCTURED_JSON)
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            r = self.client.post(
                "/api/ai/analyze-structured/",
                {"device_id": self.device.pk, "limit": 5},
                format="json",
            )
        self.assertEqual(r.status_code, 200)
        # Should return structured keys
        self.assertIn("summary", r.data)
        self.assertIn("anomalies", r.data)
        self.assertIn("alerts", r.data)
        self.assertIn("recommendations", r.data)
        self.assertIsNone(r.data.get("error"))

    def test_analyze_structured_long_measurement_key_returns_400(self):
        r = self.client.post(
            "/api/ai/analyze-structured/",
            {"device_id": self.device.pk, "measurement_key": "x" * 65},
            format="json",
        )
        self.assertEqual(r.status_code, 400)
        self.assertIn("measurement_key", str(r.data))


class CsvUploadAiAnalysisTests(TestCase):
    """Tests for CSV upload and asynchronous AI analysis."""

    def setUp(self):
        reset_client_for_tests()
        self.c = Company.objects.create(name="CsvAICo")
        self.user = User.objects.create_user("csv@ai.test", "pw", company=self.c, role="engineer")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def tearDown(self):
        reset_client_for_tests()

    def _make_csv(self, content: str = "") -> io.BytesIO:
        if not content:
            content = (
                "timestamp,temperature,humidity\n"
                "2026-01-15T10:00:00Z,22.5,65.2\n"
                "2026-01-15T10:15:00Z,23.1,64.8\n"
                "2026-01-15T10:30:00Z,24.0,64.0\n"
            )
        buf = io.BytesIO(content.encode())
        buf.name = "test_telemetry.csv"
        return buf

    def test_valid_csv_upload_returns_202(self):
        with patch("apps.tg.tasks.analyze_csv_upload_task.delay"):
            r = self.client.post(
                "/api/telemetry-uploads/",
                {"file": self._make_csv()},
                format="multipart",
            )
        self.assertIn(r.status_code, [200, 202])
        self.assertIn("id", r.data)
        self.assertEqual(r.data.get("parse_status"), "ok")

    def test_no_file_returns_400(self):
        r = self.client.post("/api/telemetry-uploads/", {}, format="multipart")
        self.assertEqual(r.status_code, 400)

    def test_non_csv_returns_400(self):
        buf = io.BytesIO(b"not a csv file")
        buf.name = "data.txt"
        r = self.client.post(
            "/api/telemetry-uploads/",
            {"file": buf},
            format="multipart",
        )
        self.assertEqual(r.status_code, 400)

    def test_empty_csv_returns_422(self):
        buf = io.BytesIO(b"")
        buf.name = "empty.csv"
        r = self.client.post(
            "/api/telemetry-uploads/",
            {"file": buf},
            format="multipart",
        )
        self.assertEqual(r.status_code, 422)

    def test_csv_parse_records_column_names(self):
        with patch("apps.tg.tasks.analyze_csv_upload_task.delay"):
            r = self.client.post(
                "/api/telemetry-uploads/",
                {"file": self._make_csv()},
                format="multipart",
            )
        self.assertIn(r.status_code, [200, 202])
        cols = r.data.get("column_names") or []
        self.assertIn("timestamp", cols)
        self.assertIn("temperature", cols)

    def test_csv_upload_sets_running_or_ready_status(self):
        """After upload the analysis_status should be 'running' (async) or 'ready' (eager)."""
        with patch("apps.tg.tasks.analyze_csv_upload_task.delay"):
            r = self.client.post(
                "/api/telemetry-uploads/",
                {"file": self._make_csv()},
                format="multipart",
            )
        self.assertIn(r.status_code, [200, 202])
        self.assertIn(
            r.data.get("analysis_status"),
            ["running", "ready", "pending"],
        )

    @override_settings(CELERY_TASK_ALWAYS_EAGER=True, OPENAI_API_KEY="sk-fake-key")
    def test_reanalyze_endpoint_returns_running_or_accepted(self):
        with patch("apps.tg.tasks.analyze_csv_upload_task.delay"):
            upload_resp = self.client.post(
                "/api/telemetry-uploads/",
                {"file": self._make_csv()},
                format="multipart",
            )
        upload_id = upload_resp.data["id"]

        mock_resp = _make_openai_mock(MOCK_STRUCTURED_JSON)
        with patch("apps.tg.services.openai_service.get_client") as mock_get:
            mock_client = MagicMock()
            mock_client.chat.completions.create.return_value = mock_resp
            mock_get.return_value = mock_client
            with patch("apps.tg.tasks.analyze_csv_upload_task.delay"):
                r = self.client.post(
                    f"/api/telemetry-uploads/{upload_id}/reanalyze/",
                    {},
                    format="json",
                )
        self.assertIn(r.status_code, [200, 202])
        self.assertIn(
            r.data.get("status") or r.data.get("analysis_status"),
            ["running", "ready", "pending", "accepted"],
        )
