"""
Isolated unit tests for Django Channels WebSocket consumers.

All DB-touching helpers inside consumers are replaced with AsyncMock so these
tests run without a real database connection and without needing TransactionTestCase.
"""
from __future__ import annotations

import json
from unittest.mock import AsyncMock, patch

from channels.routing import URLRouter
from channels.testing import WebsocketCommunicator
from django.test import TestCase, override_settings

from apps.tg.routing import websocket_urlpatterns

# The ASGI app used in every test — bypass AllowedHostsOriginValidator.
_APP = URLRouter(websocket_urlpatterns)


def _comm(path: str) -> WebsocketCommunicator:
    return WebsocketCommunicator(_APP, path)


# ---------------------------------------------------------------------------
# Unauthenticated / malformed-token rejection (no mocks required — consumers
# short-circuit before any DB call when token is absent).
# ---------------------------------------------------------------------------

@override_settings(
    CHANNEL_LAYERS={"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}
)
class ConsumerRejectNoTokenTests(TestCase):
    """Every consumer must close with 4401 when no JWT is provided."""

    async def test_project_consumer_no_token(self):
        comm = _comm("ws/project/1/")
        connected, code = await comm.connect()
        self.assertFalse(connected)
        self.assertEqual(code, 4401)

    async def test_device_by_id_consumer_no_token(self):
        comm = _comm("ws/device/1/")
        connected, code = await comm.connect()
        self.assertFalse(connected)
        self.assertEqual(code, 4401)

    async def test_alerts_consumer_no_token(self):
        comm = _comm("ws/alerts/")
        connected, code = await comm.connect()
        self.assertFalse(connected)
        self.assertEqual(code, 4401)

    async def test_device_command_consumer_no_key(self):
        comm = _comm("ws/device/1/commands/")
        connected, code = await comm.connect()
        self.assertFalse(connected)
        self.assertEqual(code, 4401)

    async def test_device_by_serial_consumer_empty_serial(self):
        # The serial param in the URL is captured by the router; an empty path
        # segment won't route to the consumer at all (404), but a whitespace-only
        # value after unquote triggers the 4400 guard.
        comm = _comm("ws/device/by-serial/%20/")
        connected, code = await comm.connect()
        self.assertFalse(connected)
        self.assertIn(code, (4400, 4401))


# ---------------------------------------------------------------------------
# ProjectLiveConsumer
# ---------------------------------------------------------------------------

@override_settings(
    CHANNEL_LAYERS={"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}
)
class ProjectLiveConsumerTests(TestCase):

    async def test_accept_when_authorized(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=99),
            patch("apps.tg.consumers.user_can_access_project", new_callable=AsyncMock, return_value=True),
        ):
            comm = _comm("ws/project/42/?token=fake-jwt")
            connected, _ = await comm.connect()
            self.assertTrue(connected)
            await comm.disconnect()

    async def test_reject_when_user_not_in_project(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=99),
            patch("apps.tg.consumers.user_can_access_project", new_callable=AsyncMock, return_value=False),
        ):
            comm = _comm("ws/project/42/?token=fake-jwt")
            connected, code = await comm.connect()
            self.assertFalse(connected)
            self.assertEqual(code, 4401)

    async def test_reject_when_token_invalid(self):
        with patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=None):
            comm = _comm("ws/project/42/?token=bad-token")
            connected, code = await comm.connect()
            self.assertFalse(connected)
            self.assertEqual(code, 4401)

    async def test_telemetry_event_forwarded_to_client(self):
        """Group telemetry_event messages must be JSON-forwarded over the WebSocket."""
        from channels.layers import get_channel_layer

        project_id = 7
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.user_can_access_project", new_callable=AsyncMock, return_value=True),
        ):
            comm = _comm(f"ws/project/{project_id}/?token=fake-jwt")
            connected, _ = await comm.connect()
            self.assertTrue(connected)

            channel_layer = get_channel_layer()
            payload = {"device_id": 5, "value": 23.4}
            await channel_layer.group_send(
                f"project_{project_id}",
                {"type": "telemetry.event", "payload": payload},
            )

            raw = await comm.receive_from()
            data = json.loads(raw)
            self.assertEqual(data["device_id"], 5)
            self.assertAlmostEqual(data["value"], 23.4)

            await comm.disconnect()


# ---------------------------------------------------------------------------
# DeviceLiveConsumer (by primary key)
# ---------------------------------------------------------------------------

@override_settings(
    CHANNEL_LAYERS={"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}
)
class DeviceLiveConsumerTests(TestCase):

    async def test_accept_when_authorized(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.user_can_access_device", new_callable=AsyncMock, return_value=True),
        ):
            comm = _comm("ws/device/3/?token=fake-jwt")
            connected, _ = await comm.connect()
            self.assertTrue(connected)
            await comm.disconnect()

    async def test_reject_when_device_belongs_to_other_tenant(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.user_can_access_device", new_callable=AsyncMock, return_value=False),
        ):
            comm = _comm("ws/device/3/?token=fake-jwt")
            connected, code = await comm.connect()
            self.assertFalse(connected)
            self.assertEqual(code, 4401)

    async def test_telemetry_event_forwarded(self):
        from channels.layers import get_channel_layer

        device_id = 3
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.user_can_access_device", new_callable=AsyncMock, return_value=True),
        ):
            comm = _comm(f"ws/device/{device_id}/?token=fake-jwt")
            connected, _ = await comm.connect()
            self.assertTrue(connected)

            channel_layer = get_channel_layer()
            payload = {"metric": "temperature", "value": 37.1}
            await channel_layer.group_send(
                f"device_{device_id}",
                {"type": "telemetry.event", "payload": payload},
            )

            raw = await comm.receive_from()
            data = json.loads(raw)
            self.assertEqual(data["metric"], "temperature")

            await comm.disconnect()


# ---------------------------------------------------------------------------
# DeviceLiveBySerialConsumer
# ---------------------------------------------------------------------------

@override_settings(
    CHANNEL_LAYERS={"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}
)
class DeviceLiveBySerialConsumerTests(TestCase):

    async def test_accept_when_serial_resolves(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.device_pk_for_serial", new_callable=AsyncMock, return_value=10),
        ):
            comm = _comm("ws/device/by-serial/SN-001/?token=fake-jwt")
            connected, _ = await comm.connect()
            self.assertTrue(connected)
            await comm.disconnect()

    async def test_reject_when_serial_not_found(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.device_pk_for_serial", new_callable=AsyncMock, return_value=None),
        ):
            comm = _comm("ws/device/by-serial/UNKNOWN/?token=fake-jwt")
            connected, code = await comm.connect()
            self.assertFalse(connected)
            self.assertEqual(code, 4404)


# ---------------------------------------------------------------------------
# AlertsFeedConsumer
# ---------------------------------------------------------------------------

@override_settings(
    CHANNEL_LAYERS={"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}
)
class AlertsFeedConsumerTests(TestCase):

    async def test_accept_when_user_has_company(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.user_company_id", new_callable=AsyncMock, return_value=5),
        ):
            comm = _comm("ws/alerts/?token=fake-jwt")
            connected, _ = await comm.connect()
            self.assertTrue(connected)
            await comm.disconnect()

    async def test_reject_when_user_has_no_company(self):
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.user_company_id", new_callable=AsyncMock, return_value=None),
        ):
            comm = _comm("ws/alerts/?token=fake-jwt")
            connected, code = await comm.connect()
            self.assertFalse(connected)
            self.assertEqual(code, 4403)

    async def test_alert_event_forwarded(self):
        from channels.layers import get_channel_layer

        company_id = 5
        with (
            patch("apps.tg.consumers.get_user_id_from_token", new_callable=AsyncMock, return_value=1),
            patch("apps.tg.consumers.user_company_id", new_callable=AsyncMock, return_value=company_id),
        ):
            comm = _comm("ws/alerts/?token=fake-jwt")
            connected, _ = await comm.connect()
            self.assertTrue(connected)

            channel_layer = get_channel_layer()
            payload = {"alert_id": 99, "severity": "critical"}
            await channel_layer.group_send(
                f"alerts_company_{company_id}",
                {"type": "alert.event", "payload": payload},
            )

            raw = await comm.receive_from()
            data = json.loads(raw)
            self.assertEqual(data["alert_id"], 99)
            self.assertEqual(data["severity"], "critical")

            await comm.disconnect()


# ---------------------------------------------------------------------------
# DeviceCommandConsumer
# ---------------------------------------------------------------------------

@override_settings(
    CHANNEL_LAYERS={"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}
)
class DeviceCommandConsumerTests(TestCase):

    async def test_accept_with_valid_device_key(self):
        with patch(
            "apps.tg.consumers._authenticate_device_by_key",
            new_callable=AsyncMock,
            return_value=True,
        ):
            comm = _comm("ws/device/1/commands/?key=valid-key")
            connected, _ = await comm.connect()
            self.assertTrue(connected)
            await comm.disconnect()

    async def test_reject_with_invalid_device_key(self):
        with patch(
            "apps.tg.consumers._authenticate_device_by_key",
            new_callable=AsyncMock,
            return_value=False,
        ):
            comm = _comm("ws/device/1/commands/?key=wrong-key")
            connected, code = await comm.connect()
            self.assertFalse(connected)
            self.assertEqual(code, 4401)

    async def test_command_dispatch_sent_to_device(self):
        """command_dispatch handler must relay the command payload over the WebSocket."""
        from channels.layers import get_channel_layer

        device_id = 1
        with patch(
            "apps.tg.consumers._authenticate_device_by_key",
            new_callable=AsyncMock,
            return_value=True,
        ):
            comm = _comm(f"ws/device/{device_id}/commands/?key=valid-key")
            connected, _ = await comm.connect()
            self.assertTrue(connected)

            channel_layer = get_channel_layer()
            command_payload = {"command_id": 11, "action": "reboot", "params": {}}
            await channel_layer.group_send(
                f"device_commands_{device_id}",
                {"type": "command.dispatch", "command": command_payload},
            )

            raw = await comm.receive_from()
            data = json.loads(raw)
            self.assertEqual(data["type"], "command")
            self.assertEqual(data["command_id"], 11)
            self.assertEqual(data["action"], "reboot")

            await comm.disconnect()
