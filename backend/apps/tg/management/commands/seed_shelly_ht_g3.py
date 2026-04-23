"""
Create a dashboard user + Shelly H&T Gen3 device (HTTP poll via Shelly.GetStatus).

The Django server must reach the Shelly on your LAN (default host 192.168.33.1).
Run Celery worker + beat so poll_devices_telemetry runs every 2 minutes, or poll manually.

  USE_SQLITE=1 python manage.py seed_shelly_ht_g3
  USE_SQLITE=1 python manage.py seed_shelly_ht_g3 --host 192.168.33.1 --email me@home.local

Then: set NEXT_PUBLIC_DJANGO_API_URL in Next.js .env.local, sign in with the printed credentials,
open Dashboard → Devices.
"""
from __future__ import annotations

from argparse import ArgumentParser
from typing import Any

from django.core.management.base import BaseCommand

from apps.tg.models import Asset, Company, Device, DeviceType, Project, User
from apps.tg.services.device_type_canonical import canonical_for_slug


class Command(BaseCommand):
    help = "Seed company, user, Shelly H&T Gen3 device type, project, and poll-configured device."

    def add_arguments(self, parser: ArgumentParser) -> None:
        parser.add_argument(
            "--host",
            default="192.168.33.1",
            help="Shelly device IP or hostname on the LAN (default: 192.168.33.1)",
        )
        parser.add_argument(
            "--email",
            default="shelly-home@testogauge.local",
            help="Dashboard login email",
        )
        parser.add_argument(
            "--password",
            default="demo12345",
            help="Dashboard login password",
        )
        parser.add_argument(
            "--serial",
            default="SHELLY-HTG3-001",
            help="Unique device serial stored in the platform (and sent as device_serial when polling)",
        )
        parser.add_argument(
            "--company",
            default="Shelly Home",
            help="Company name",
        )
        parser.add_argument(
            "--project",
            default="Home monitoring",
            help="Project name",
        )

    def handle(self, *args: Any, **options: Any) -> None:
        host = str(options["host"]).strip().rstrip("/")
        email = str(options["email"]).strip()
        password = str(options["password"])
        serial = str(options["serial"]).strip()
        company_name = str(options["company"]).strip()
        project_name = str(options["project"]).strip()

        if not host or not email or not serial:
            self.stderr.write(self.style.ERROR("host, email, and serial are required."))
            return

        company, _ = Company.objects.get_or_create(
            name=company_name,
            defaults={"is_demo": False},
        )

        try:
            user = User.objects.get(email=email)
            created = False
        except User.DoesNotExist:
            user = User.objects.create_user(
                email,
                password,
                company=company,
                role="owner",
                first_name="Shelly",
                last_name="Owner",
            )
            created = True
        if user.company.pk != company.pk:
            user.company = company
        user.role = "owner"
        user.is_active = True
        user.set_password(password)
        user.save(update_fields=["company", "role", "is_active", "password"])
        action = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f"{action} user {email} (password: {password})"))

        slug = "shelly_ht_gen3"
        c = canonical_for_slug("temp_humidity_sensor")
        dt, _ = DeviceType.objects.update_or_create(
            slug=slug,
            defaults={
                "name": "Shelly H&T Gen3",
                "description": "Wi-Fi temperature & humidity (Shelly Gen3 RPC / Shelly.GetStatus).",
                "ingest_adapter": "shelly",
                "measurement_schema": c["measurement_schema"],
                "visualization_config": c["visualization_config"],
                "ai_config": c["ai_config"],
            },
        )

        project, _ = Project.objects.get_or_create(
            company=company,
            name=project_name,
            defaults={"location": "Local", "status": "healthy"},
        )

        asset, _ = Asset.objects.get_or_create(
            project=project,
            name="Shelly sensor",
            defaults={"asset_type": "environmental"},
        )

        rpc_url = f"http://{host}/rpc"
        polling_config: dict[str, object] = {
            "endpoint_url": rpc_url,
            "method": "POST",
            "headers": {"Content-Type": "application/json"},
            "body": {"id": 1, "method": "Shelly.GetStatus"},
            "interval_seconds": 60,
            "timeout_seconds": 15,
        }

        plain_key = Device.generate_api_key()
        device, d_created = Device.objects.get_or_create(
            serial_number=serial,
            defaults={
                "display_name": "Shelly H&T Gen3",
                "model_name": "Shelly H&T Gen3",
                "vendor": "Shelly",
                "device_type": dt,
                "project": project,
                "asset": asset,
                "connection_mode": "poll",
                "polling_config": polling_config,
                "onboarding_state": "awaiting_first_data",
                "status": "offline",
            },
        )
        if not d_created:
            device.display_name = device.display_name or "Shelly H&T Gen3"
            device.model_name = device.model_name or "Shelly H&T Gen3"
            device.vendor = device.vendor or "Shelly"
            device.device_type = dt
            device.project = project
            device.asset = asset
            device.connection_mode = "poll"
            device.polling_config = polling_config
            device.save()

        device.set_api_key(plain_key)
        device.save(update_fields=["api_key_hash"])

        self.stdout.write(self.style.SUCCESS(f"Device {serial} ({'created' if d_created else 'updated'})"))
        self.stdout.write(f"  Poll URL: {rpc_url}  POST body: Shelly.GetStatus")
        self.stdout.write(
            self.style.WARNING(
                "  Ensure this server can open that URL (same LAN as the Shelly). "
                "Start Celery worker + beat for automatic polling every 2 minutes."
            )
        )
        self.stdout.write("  Optional push key (webhooks / manual curl): " + plain_key)
        self.stdout.write("")
        self.stdout.write("Dashboard (Next.js):")
        self.stdout.write("  1. Set NEXT_PUBLIC_DJANGO_API_URL to your Django base URL (e.g. http://127.0.0.1:8000).")
        self.stdout.write(f"  2. Sign in as {email} / {password}")
        self.stdout.write("  3. Open Devices → select this sensor (charts fill after the first successful poll).")
        self.stdout.write("")
        self.stdout.write("Manual poll (dev shell):")
        self.stdout.write(
            "  python manage.py shell -c \"from apps.tg.models import Device; "
            "from apps.tg.services.device_poll import poll_one_device; "
            f"d=Device.objects.get(serial_number='{serial}'); print(poll_one_device(d, force=True))\""
        )
