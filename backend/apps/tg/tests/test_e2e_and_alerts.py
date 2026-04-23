import json
from unittest.mock import patch, MagicMock
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from apps.tg.models import Company, Device, DeviceType, Project, TelemetryReading, User, Asset, ThresholdRule, Alert, Report

class E2EFlowTest(TestCase):
    def setUp(self):
        self.client = APIClient()

    @patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
    def test_full_e2e_flow(self, mock_alert, mock_telemetry, mock_task):
        # 1. Signup
        signup_payload = {
            "email": "e2e@example.com",
            "password": "Password123!",
            "company_name": "E2E Corp",
            "name": "E2E User"
        }
        res_signup = self.client.post("/api/auth/signup/", signup_payload, format="json")
        self.assertEqual(res_signup.status_code, 201)

        # 2. Login
        res_login = self.client.post("/api/auth/login/", {"email": "e2e@example.com", "password": "Password123!"}, format="json")
        self.assertEqual(res_login.status_code, 200)
        token = res_login.data["access"]
        auth_header = f"Bearer {token}"

        # 3. Create Project
        res_project = self.client.post("/api/projects/", {"name": "E2E Project", "location": "HQ"}, format="json", HTTP_AUTHORIZATION=auth_header)
        self.assertEqual(res_project.status_code, 201)
        project_id = res_project.data["id"]

        # 4. Create Asset
        res_asset = self.client.post("/api/assets/", {"project": project_id, "name": "E2E Asset", "asset_type": "HVAC"}, format="json", HTTP_AUTHORIZATION=auth_header)
        self.assertEqual(res_asset.status_code, 201)
        asset_id = res_asset.data["id"]

        # Device Type setup
        dt = DeviceType.objects.create(
            slug="e2e-dt",
            name="E2E DT",
            measurement_schema={
                "schema_version": 1,
                "measurements": [{"key": "temp", "label": "T", "unit": "C"}],
                "ingest_mapping": {"adapter": "generic_http"}
            }
        )

        # 5. Register Device
        res_device = self.client.post("/api/devices/", {"serial_number": "E2E-DEV-01", "device_type": dt.id, "project": project_id, "asset": asset_id}, format="json", HTTP_AUTHORIZATION=auth_header)
        self.assertEqual(res_device.status_code, 201)
        api_key = res_device.data["plain_api_key"]

        # 6. Ingest Telemetry
        res_ingest = self.client.post("/api/iot/ingest/", {
            "device_serial": "E2E-DEV-01",
            "timestamp": timezone.now().isoformat(),
            "measurements": {"temp": 24.5}
        }, format="json", HTTP_X_DEVICE_KEY=api_key)
        self.assertEqual(res_ingest.status_code, 201)

        # 7. Check Reading Exists
        readings = TelemetryReading.objects.filter(device__serial_number="E2E-DEV-01")
        self.assertEqual(readings.count(), 1)


class AlertTriggerTest(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Alert Co")
        self.project = Project.objects.create(company=self.company, name="Alert Project")
        self.dt = DeviceType.objects.create(slug="alert-dt", name="Alert DT")
        self.device = Device.objects.create(serial_number="ALERT-DEV-1", device_type=self.dt, project=self.project, onboarding_state="registered")
        self.api_key = "test-alert-key"
        self.device.set_api_key(self.api_key)
        self.device.save()
        self.client = APIClient()

        self.rule = ThresholdRule.objects.create(
            company=self.company,
            device_type=self.dt,
            measurement_key="temp",
            operator="gt",
            threshold_value=30.0,
            severity="critical",
            is_active=True
        )

    @patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
    def test_ingest_above_threshold_creates_alert(self, mock_alert, mock_telemetry, mock_task):
        res = self.client.post("/api/iot/ingest/", {
            "device_serial": "ALERT-DEV-1",
            "timestamp": timezone.now().isoformat(),
            "measurements": {"temp": 35.0} # Over the threshold value of 30.0
        }, format="json", HTTP_X_DEVICE_KEY=self.api_key)
        
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Alert.objects.filter(device=self.device).count(), 1)
        alert = Alert.objects.first()
        self.assertEqual(alert.severity, "critical")
        self.assertEqual(alert.actual_value, 35.0)


class AiEndpointTest(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="AI Co")
        self.user = User.objects.create_user("ai@example.com", "Password123!", company=self.company, role="engineer")
        self.project = Project.objects.create(company=self.company, name="AI Project")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    @patch("apps.tg.services.ai_summary_service.chat_text")
    def test_summaries_generate_mocked(self, mock_chat_text):
        chat_outcome = MagicMock()
        chat_outcome.ok = True
        chat_outcome.text = "This is a mocked AI summary."
        mock_chat_text.return_value = chat_outcome

        res = self.client.post("/api/ai/summaries/generate/", {
            "scope": "project",
            "project_id": self.project.id,
            "start_date": (timezone.now() - timezone.timedelta(days=1)).strftime("%Y-%m-%d"),
            "end_date": timezone.now().strftime("%Y-%m-%d")
        }, format="json")
        print("DEBUG SUMMARY:", res.data)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["summary"], "This is a mocked AI summary.")


class AiAssistantFallbackTest(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="AI Fallback Co")
        self.user = User.objects.create_user("fallback@example.com", "Password123!", company=self.company, role="engineer")
        self.project = Project.objects.create(company=self.company, name="Fallback Project")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    @patch("apps.tg.services.openai_service.get_client", return_value=None) # No OpenAI Key
    def test_assistant_fallback(self, mock_get_client):
        res = self.client.post("/api/ai/assistant/query/", {
            "question": "What is the status?",
            "project": self.project.id
        }, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertIn("fallback", res.data.get("note", "").lower())


class DuplicateEmailSignupTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.payload = {
            "email": "duplicate@example.com",
            "password": "Password123!",
            "company_name": "Dup Co"
        }

    def test_duplicate_email_returns_400(self):
        res1 = self.client.post("/api/auth/signup/", self.payload, format="json")
        self.assertEqual(res1.status_code, 201)
        
        res2 = self.client.post("/api/auth/signup/", self.payload, format="json")
        self.assertEqual(res2.status_code, 400)
        self.assertIn("exists", str(res2.data).lower())


class PushEndpointTest(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Push Co")
        self.dt = DeviceType.objects.create(slug="push-dt", name="Push DT")
        self.project = Project.objects.create(company=self.company, name="Push Project")
        self.device = Device.objects.create(serial_number="PUSH-DEV-1", device_type=self.dt, project=self.project, onboarding_state="registered")
        self.api_key = "test-push-key"
        self.device.set_api_key(self.api_key)
        self.device.save()
        self.client = APIClient()

    @patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
    def test_iot_ingest_push_endpoint(self, _a, _b, _c):
        res = self.client.post("/api/iot/ingest/push/", {
            "device_serial": "PUSH-DEV-1",
            "timestamp": timezone.now().isoformat(),
            "measurements": {"temp": 20.0}
        }, format="json", HTTP_X_DEVICE_KEY=self.api_key)
        self.assertEqual(res.status_code, 201)


class VendorPathIngestTest(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Vendor Co")
        self.dt = DeviceType.objects.create(
            slug="vendor-dt", 
            name="Vendor DT",
            measurement_schema={
                "schema_version": 1,
                "measurements": [{"key": "temperature", "label": "T", "unit": "C"}],
                "ingest_validation_mode": "off",
                "ingest_mapping": {
                    "field_map": {"t_ext": "temperature"}
                }
            }
        )
        self.project = Project.objects.create(company=self.company, name="Vendor Project")
        self.device = Device.objects.create(serial_number="VENDOR-DEV-1", device_type=self.dt, project=self.project, onboarding_state="registered")
        self.api_key = "test-vendor-key"
        self.device.set_api_key(self.api_key)
        self.device.save()
        self.client = APIClient()

    @patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
    def test_vendor_path_with_field_map(self, _a, _b, _c):
        res = self.client.post("/api/iot/ingest/shelly/", {
            "device_serial": "VENDOR-DEV-1",
            "timestamp": timezone.now().isoformat(),
            "t_ext": 28.5
        }, format="json", HTTP_X_DEVICE_KEY=self.api_key)
        
        self.assertEqual(res.status_code, 201)
        reading = TelemetryReading.objects.filter(device=self.device).last()
        self.assertEqual(reading.measurements["temperature"], 28.5)


class ReportGenerationTest(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Report Co")
        self.user = User.objects.create_user("report@example.com", "Password123!", company=self.company, role="engineer")
        self.project = Project.objects.create(company=self.company, name="Report Project")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_report_generation(self):
        with patch("apps.tg.tasks.generate_report_task.delay") as mock_task:
            res = self.client.post("/api/reports/", {
                "project": self.project.id,
                "report_type": "monitoring_summary"
            }, format="json")
            
            self.assertEqual(res.status_code, 202)
            mock_task.assert_called_once()
            report_id = res.data["id"]
            
            report = Report.objects.get(id=report_id)
            self.assertEqual(report.status, "pending")
