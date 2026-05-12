"""
Django management command: mqtt_subscriber

Subscribes to envirowatch/+/data and stores readings.
Auto-registers new devices under a default company + project.

Usage:
    python manage.py mqtt_subscriber
    python manage.py mqtt_subscriber --host broker.example.com --port 1883

Environment variables (override CLI defaults):
    MQTT_HOST, MQTT_PORT, MQTT_USER, MQTT_PASS
    MQTT_DEFAULT_COMPANY_ID, MQTT_DEFAULT_PROJECT_ID
"""

from __future__ import annotations

import json
import logging
import os
import signal
import sys
from datetime import datetime, timezone
from typing import Any

import paho.mqtt.client as mqtt
from django.core.management.base import BaseCommand, CommandParser
from django.db import transaction

logger = logging.getLogger("mqtt_subscriber")
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [MQTT] %(levelname)s %(message)s",
    datefmt="%H:%M:%S",
)

TOPIC_FILTER = "envirowatch/+/data"


class Command(BaseCommand):
    help = "Subscribe to MQTT broker and ingest EnviroWatch device readings"

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument("--host",       default=os.getenv("MQTT_HOST", "localhost"))
        parser.add_argument("--port",       type=int, default=int(os.getenv("MQTT_PORT", "1883")))
        parser.add_argument("--user",       default=os.getenv("MQTT_USER", ""))
        parser.add_argument("--password",   default=os.getenv("MQTT_PASS", ""))
        parser.add_argument("--company-id", type=int, default=int(os.getenv("MQTT_DEFAULT_COMPANY_ID", "1")),
                            help="Company ID to assign auto-registered devices")
        parser.add_argument("--project-id", type=int, default=int(os.getenv("MQTT_DEFAULT_PROJECT_ID", "1")),
                            help="Project ID to assign auto-registered devices")
        parser.add_argument("--keepalive",  type=int, default=60)

    def handle(self, *args: Any, **options: Any) -> None:
        # Lazy import so Django ORM is ready
        from apps.tg.models import Company, Device, DeviceType, Project, TelemetryReading

        host       = options["host"]
        port       = options["port"]
        company_id = options["company_id"]
        project_id = options["project_id"]

        self.stdout.write(f"Connecting to MQTT broker {host}:{port} …")

        client = mqtt.Client(client_id="envirowatch-subscriber", clean_session=True)

        if options["user"]:
            client.username_pw_set(options["user"], options["password"])

        def on_connect(c: mqtt.Client, userdata: Any, flags: dict, rc: int) -> None:
            if rc == 0:
                logger.info("Connected to broker — subscribing to %s", TOPIC_FILTER)
                c.subscribe(TOPIC_FILTER, qos=1)
            else:
                logger.error("Connection failed, rc=%d", rc)

        def on_disconnect(c: mqtt.Client, userdata: Any, rc: int) -> None:
            if rc != 0:
                logger.warning("Unexpected disconnect rc=%d — will auto-reconnect", rc)

        def on_message(c: mqtt.Client, userdata: Any, msg: mqtt.MQTTMessage) -> None:
            try:
                _ingest(msg.topic, msg.payload, company_id, project_id)
            except Exception:
                logger.exception("Error processing message on %s", msg.topic)

        def _ingest(topic: str, payload: bytes, company_id: int, project_id: int) -> None:
            # topic = envirowatch/{device_id}/data
            parts = topic.split("/")
            if len(parts) < 2:
                return
            device_id_str = parts[1]

            try:
                data = json.loads(payload)
            except json.JSONDecodeError:
                logger.warning("Bad JSON on %s: %r", topic, payload[:120])
                return

            temperature = data.get("temperature")
            humidity    = data.get("humidity")
            pressure    = data.get("pressure")
            ts_raw      = data.get("timestamp")
            name        = data.get("name", device_id_str)
            location    = data.get("location", "")

            try:
                ts = datetime.fromisoformat(ts_raw.replace("Z", "+00:00")) if ts_raw else datetime.now(timezone.utc)
            except (ValueError, AttributeError):
                ts = datetime.now(timezone.utc)

            with transaction.atomic():
                device, created = _get_or_create_device(
                    device_id_str, name, location, company_id, project_id,
                    Device, DeviceType, Company, Project,
                )

                measurements: dict[str, float] = {}
                if temperature is not None:
                    measurements["temperature"] = float(temperature)
                if humidity is not None:
                    measurements["humidity"] = float(humidity)
                if pressure is not None:
                    measurements["pressure"] = float(pressure)

                TelemetryReading.objects.create(
                    device=device,
                    timestamp=ts,
                    measurements=measurements,
                    ingest_source="mqtt",
                    raw_payload=data,
                )

                # Update device status
                Device.objects.filter(pk=device.pk).update(
                    status="online",
                    last_seen=datetime.now(timezone.utc),
                    display_name=name or device.display_name,
                )

                if created:
                    logger.info("NEW DEVICE registered: %s (%s @ %s)", device_id_str, name, location)
                    _notify_new_device(device)
                else:
                    logger.debug("Reading stored for %s — temp=%.1f hum=%.1f",
                                 device_id_str,
                                 measurements.get("temperature", float("nan")),
                                 measurements.get("humidity", float("nan")))

        client.on_connect    = on_connect
        client.on_disconnect = on_disconnect
        client.on_message    = on_message

        client.reconnect_delay_set(min_delay=2, max_delay=30)
        client.connect(host, port, options["keepalive"])

        # Graceful shutdown on SIGTERM / SIGINT
        def _shutdown(sig: int, frame: Any) -> None:
            logger.info("Shutting down MQTT subscriber…")
            client.disconnect()
            sys.exit(0)

        signal.signal(signal.SIGTERM, _shutdown)
        signal.signal(signal.SIGINT,  _shutdown)

        self.stdout.write(self.style.SUCCESS(f"MQTT subscriber running — listening on {TOPIC_FILTER}"))
        client.loop_forever()


def _get_or_create_device(
    serial: str,
    display_name: str,
    location: str,
    company_id: int,
    project_id: int,
    Device: Any,
    DeviceType: Any,
    Company: Any,
    Project: Any,
) -> tuple[Any, bool]:
    try:
        device = Device.objects.get(serial_number=serial)
        return device, False
    except Device.DoesNotExist:
        pass

    # Resolve default DeviceType (slug "enviro-bme280"), create if missing
    device_type, _ = DeviceType.objects.get_or_create(
        slug="enviro-bme280",
        defaults={
            "name": "EnviroWatch BME280",
            "description": "ESP32 + BME280 environmental sensor (temperature, humidity, pressure)",
            "ingest_adapter": "generic_mqtt",
            "measurement_schema": {
                "schema_version": 1,
                "measurements": [
                    {"key": "temperature", "label": "Temperature", "unit": "°C"},
                    {"key": "humidity",    "label": "Humidity",    "unit": "%"},
                    {"key": "pressure",    "label": "Pressure",    "unit": "hPa"},
                ],
            },
            "visualization_config": {
                "version": 1,
                "series": [
                    {"measurement_key": "temperature", "chart": "line", "title": "Temperature", "y_axis_label": "°C", "color_rgb": "37,99,235"},
                    {"measurement_key": "humidity",    "chart": "line", "title": "Humidity",    "y_axis_label": "%",   "color_rgb": "14,165,233"},
                    {"measurement_key": "pressure",    "chart": "line", "title": "Pressure",    "y_axis_label": "hPa", "color_rgb": "99,102,241"},
                ],
            },
        },
    )

    try:
        project = Project.objects.get(pk=project_id)
    except Project.DoesNotExist:
        # Fall back to the first project in the company
        project = Project.objects.filter(company_id=company_id).first()
        if project is None:
            raise RuntimeError(
                f"No project found for company_id={company_id}. "
                "Create a project in the dashboard first, then set MQTT_DEFAULT_PROJECT_ID."
            )

    now = __import__("django.utils.timezone", fromlist=["now"]).now()

    device = Device.objects.create(
        serial_number=serial,
        display_name=display_name or serial,
        device_type=device_type,
        project=project,
        status="online",
        onboarding_state="active",
        last_seen=now,
        first_seen_at=now,
        activated_at=now,
        metadata={"location": location, "source": "mqtt_auto_register"},
        tags=["mqtt", "auto-registered", location.lower()] if location else ["mqtt", "auto-registered"],
        connection_mode="push",
    )
    return device, True


def _notify_new_device(device: Any) -> None:
    """Send a Django Channels group message so the dashboard shows a notification."""
    try:
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync

        layer = get_channel_layer()
        if layer is None:
            return

        async_to_sync(layer.group_send)(
            f"company_{device.project.company_id}",
            {
                "type": "new_device",
                "device_id": device.serial_number,
                "display_name": device.display_name,
                "location": device.metadata.get("location", ""),
            },
        )
    except Exception:
        pass  # Channels may not be configured — notification is best-effort
