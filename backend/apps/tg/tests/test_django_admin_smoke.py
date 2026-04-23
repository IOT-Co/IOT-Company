"""
Django admin smoke tests — ensure index and key changelists load for staff.

Manual smoke (after migrate + seed_dev_superuser):
- Run API: USE_SQLITE=1 python manage.py runserver 0.0.0.0:8000
  (or docker compose up api postgres redis)
- Open http://127.0.0.1:8000/admin/ — login admin@testogauge.local / demo12345
  (after SEED_DEV_SUPERUSER=1 python manage.py seed_dev_superuser)
- Click Company → Project → Device; save a trivial field on a test row.
- For Celery schedules: docker compose including celery + celery-beat per docker-compose.yml.
"""

from django.test import Client, TestCase, override_settings
from django.urls import reverse

from apps.tg.models import User


@override_settings(ALLOWED_HOSTS=["testserver", "localhost", "127.0.0.1"])
class DjangoAdminSmokeTest(TestCase):
    def setUp(self):
        self.client = Client()
        self.admin = User.objects.create_superuser(
            "admin-smoke@testogauge.local",
            "smoke-pass-123",
        )

    def test_admin_index_and_core_changelists(self):
        # Custom USERNAME_FIELD is email — Client.login still uses `username` kw with email value.
        ok = self.client.login(
            username="admin-smoke@testogauge.local",
            password="smoke-pass-123",
        )
        self.assertTrue(ok)

        r = self.client.get("/admin/")
        self.assertEqual(r.status_code, 200)

        for name in (
            "admin:tg_user_changelist",
            "admin:tg_company_changelist",
            "admin:tg_project_changelist",
            "admin:tg_device_changelist",
            "admin:tg_outgoingwebhook_changelist",
            "admin:tg_webhookdelivery_changelist",
        ):
            with self.subTest(url=name):
                url = reverse(name)
                resp = self.client.get(url)
                self.assertEqual(resp.status_code, 200, msg=f"{name} -> {url}")
