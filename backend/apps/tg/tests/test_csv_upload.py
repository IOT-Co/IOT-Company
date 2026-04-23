"""
Tests for the CSV telemetry upload API.

Covers: file validation, FK tenant-scoping, parse errors, and the async
analysis task path (Celery task is patched to avoid real OpenAI calls).
"""
from __future__ import annotations

import io
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from rest_framework.test import APIClient

from apps.tg.models import Asset, Company, Device, DeviceType, Project, User


def _make_csv(rows: list[list[str]] | None = None) -> bytes:
    """Return a minimal valid CSV with timestamp + numeric column."""
    if rows is None:
        rows = [
            ["timestamp", "temperature", "humidity"],
            ["2024-01-01T00:00:00Z", "21.5", "55.0"],
            ["2024-01-01T01:00:00Z", "22.0", "54.5"],
            ["2024-01-01T02:00:00Z", "21.8", "55.2"],
        ]
    lines = [",".join(row) for row in rows]
    return "\n".join(lines).encode()


class CsvUploadAuthTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Upload Co")
        self.user = User.objects.create_user(
            "uploader@example.com",
            "secret-pass",
            company=self.company,
            role="engineer",
        )
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_unauthenticated_upload_rejected(self):
        anon_client = APIClient()
        f = SimpleUploadedFile("data.csv", _make_csv(), content_type="text/csv")
        r = anon_client.post("/api/telemetry-uploads/", {"file": f}, format="multipart")
        self.assertEqual(r.status_code, 401)

    def test_no_file_returns_400(self):
        r = self.client.post("/api/telemetry-uploads/", {}, format="multipart")
        self.assertEqual(r.status_code, 400)

    def test_oversized_file_returns_400(self):
        # 11 MB of data
        big_data = b"timestamp,value\n" + b"2024-01-01,1.0\n" * 800_000
        f = SimpleUploadedFile("big.csv", big_data, content_type="text/csv")
        r = self.client.post("/api/telemetry-uploads/", {"file": f}, format="multipart")
        self.assertEqual(r.status_code, 400)
        self.assertIn("10 MB", r.data.get("detail", r.data.get("error", "")))

    def test_non_csv_file_returns_400(self):
        f = SimpleUploadedFile("report.pdf", b"%PDF-1.4", content_type="application/pdf")
        r = self.client.post("/api/telemetry-uploads/", {"file": f}, format="multipart")
        self.assertEqual(r.status_code, 400)
        self.assertIn("CSV", r.data.get("detail", r.data.get("error", "")))

    @patch("apps.tg.tasks.analyze_csv_upload_task.delay")
    def test_valid_csv_returns_202_and_enqueues_task(self, mock_delay):
        f = SimpleUploadedFile("sensor.csv", _make_csv(), content_type="text/csv")
        r = self.client.post("/api/telemetry-uploads/", {"file": f}, format="multipart")
        self.assertEqual(r.status_code, 202)
        # Task must be enqueued exactly once
        mock_delay.assert_called_once()
        # Response must indicate analysis is in-flight
        self.assertEqual(r.data["analysis_status"], "running")
        self.assertEqual(r.data["parse_status"], "ok")

    def test_malformed_csv_returns_422(self):
        # File with headers but only non-numeric columns — parse fails
        bad_csv = b"name,category\nfoo,bar\nbaz,qux\n"
        f = SimpleUploadedFile("bad.csv", bad_csv, content_type="text/csv")
        r = self.client.post("/api/telemetry-uploads/", {"file": f}, format="multipart")
        self.assertEqual(r.status_code, 422)
        self.assertEqual(r.data["parse_status"], "error")

    def test_empty_csv_returns_422(self):
        f = SimpleUploadedFile("empty.csv", b"", content_type="text/csv")
        r = self.client.post("/api/telemetry-uploads/", {"file": f}, format="multipart")
        self.assertEqual(r.status_code, 422)


class CsvUploadFkScopingTests(TestCase):
    """
    Uploading with device/asset/project IDs belonging to a different tenant
    must silently ignore those IDs (set to NULL) rather than persisting
    cross-tenant FK references.
    """

    def setUp(self):
        self.company_a = Company.objects.create(name="Tenant A")
        self.company_b = Company.objects.create(name="Tenant B")

        self.user_a = User.objects.create_user(
            "a@example.com", "pass", company=self.company_a, role="engineer"
        )

        self.device_type = DeviceType.objects.create(slug="generic", name="Generic")

        self.project_b = Project.objects.create(company=self.company_b, name="Proj B")
        self.asset_b = Asset.objects.create(project=self.project_b, name="Asset B")
        self.device_b = Device.objects.create(
            serial_number="DEV-B-001",
            device_type=self.device_type,
            project=self.project_b,
        )

        self.client = APIClient()
        self.client.force_authenticate(self.user_a)

    @patch("apps.tg.tasks.analyze_csv_upload_task.delay")
    def test_cross_tenant_device_id_is_ignored(self, _mock):
        f = SimpleUploadedFile("s.csv", _make_csv(), content_type="text/csv")
        r = self.client.post(
            "/api/telemetry-uploads/",
            {"file": f, "device": self.device_b.pk},
            format="multipart",
        )
        self.assertEqual(r.status_code, 202)
        # device_id must be NULL because it belongs to company_b
        self.assertIsNone(r.data.get("device"))

    @patch("apps.tg.tasks.analyze_csv_upload_task.delay")
    def test_cross_tenant_project_id_is_ignored(self, _mock):
        f = SimpleUploadedFile("s.csv", _make_csv(), content_type="text/csv")
        r = self.client.post(
            "/api/telemetry-uploads/",
            {"file": f, "project": self.project_b.pk},
            format="multipart",
        )
        self.assertEqual(r.status_code, 202)
        self.assertIsNone(r.data.get("project"))

    @patch("apps.tg.tasks.analyze_csv_upload_task.delay")
    def test_own_tenant_project_id_is_accepted(self, _mock):
        project_a = Project.objects.create(company=self.company_a, name="Proj A")
        f = SimpleUploadedFile("s.csv", _make_csv(), content_type="text/csv")
        r = self.client.post(
            "/api/telemetry-uploads/",
            {"file": f, "project": project_a.pk},
            format="multipart",
        )
        self.assertEqual(r.status_code, 202)
        self.assertEqual(r.data.get("project"), project_a.pk)
