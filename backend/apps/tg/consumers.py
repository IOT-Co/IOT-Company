import json
from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken

from urllib.parse import unquote

from apps.tg.models import Device, Project

User = get_user_model()


@database_sync_to_async
def get_user_id_from_token(token_str: str | None) -> int | None:
    if not token_str:
        return None
    try:
        token = AccessToken(token_str)
        uid = token.get("user_id")
        return int(uid) if uid is not None else None
    except (TokenError, ValueError, TypeError):
        return None


@database_sync_to_async
def user_can_access_project(user_id: int, project_id: int) -> bool:
    try:
        user = User.objects.select_related("company").get(pk=user_id)
        if user.is_superuser:
            return True
        return Project.objects.filter(
            pk=project_id, company_id=user.company_id
        ).exists()
    except User.DoesNotExist:
        return False


@database_sync_to_async
def user_can_access_device(user_id: int, device_id: int) -> bool:
    try:
        user = User.objects.get(pk=user_id)
        if user.is_superuser:
            return True
        return Device.objects.filter(
            pk=device_id, project__company_id=user.company_id
        ).exists()
    except User.DoesNotExist:
        return False


@database_sync_to_async
def device_pk_for_serial(user_id: int, serial: str) -> int | None:
    try:
        user = User.objects.get(pk=user_id)
        if user.is_superuser:
            d = Device.objects.filter(serial_number=serial).first()
        else:
            d = Device.objects.filter(
                serial_number=serial, project__company_id=user.company_id
            ).first()
        return d.id if d else None
    except User.DoesNotExist:
        return None


@database_sync_to_async
def user_company_id(user_id: int) -> int | None:
    try:
        u = User.objects.get(pk=user_id)
        return u.company_id
    except User.DoesNotExist:
        return None


class ProjectLiveConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        qs = parse_qs(self.scope.get("query_string", b"").decode())
        token = (qs.get("token") or [None])[0]
        self.project_id = int(self.scope["url_route"]["kwargs"]["project_id"])
        uid = await get_user_id_from_token(token)
        if not uid or not await user_can_access_project(uid, self.project_id):
            await self.close(code=4401)
            return
        self.group = f"project_{self.project_id}"
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        if hasattr(self, "group"):
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def telemetry_event(self, event):
        await self.send(text_data=json.dumps(event.get("payload", {})))


class DeviceLiveBySerialConsumer(AsyncJsonWebsocketConsumer):
    """Subscribe using ``serial_number``; joins the same ``device_{pk}`` channel group."""

    async def connect(self):
        qs = parse_qs(self.scope.get("query_string", b"").decode())
        token = (qs.get("token") or [None])[0]
        raw = self.scope["url_route"]["kwargs"].get("serial") or ""
        serial = unquote(str(raw)).strip()
        if not serial:
            await self.close(code=4400)
            return
        uid = await get_user_id_from_token(token)
        if not uid:
            await self.close(code=4401)
            return
        device_id = await device_pk_for_serial(uid, serial)
        if not device_id:
            await self.close(code=4404)
            return
        self.device_id = device_id
        self.group = f"device_{self.device_id}"
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        if hasattr(self, "group"):
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def telemetry_event(self, event):
        await self.send(text_data=json.dumps(event.get("payload", {})))


class DeviceLiveConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        qs = parse_qs(self.scope.get("query_string", b"").decode())
        token = (qs.get("token") or [None])[0]
        self.device_id = int(self.scope["url_route"]["kwargs"]["device_id"])
        uid = await get_user_id_from_token(token)
        if not uid or not await user_can_access_device(uid, self.device_id):
            await self.close(code=4401)
            return
        self.group = f"device_{self.device_id}"
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        if hasattr(self, "group"):
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def telemetry_event(self, event):
        await self.send(text_data=json.dumps(event.get("payload", {})))


class AlertsFeedConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        qs = parse_qs(self.scope.get("query_string", b"").decode())
        token = (qs.get("token") or [None])[0]
        uid = await get_user_id_from_token(token)
        if not uid:
            await self.close(code=4401)
            return
        cid = await user_company_id(uid)
        if not cid:
            await self.close(code=4403)
            return
        self.group = f"alerts_company_{cid}"
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        if hasattr(self, "group"):
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def alert_event(self, event):
        await self.send(text_data=json.dumps(event.get("payload", {})))


@database_sync_to_async
def _authenticate_device_by_key(raw_key: str, device_id: int) -> bool:
    """Returns True if raw_key matches the stored api_key_hash for device_id."""
    try:
        device = Device.objects.get(pk=device_id)
        return bool(device.api_key_hash and device.api_key_hash == Device.hash_api_key(raw_key))
    except Device.DoesNotExist:
        return False


class DeviceCommandConsumer(AsyncJsonWebsocketConsumer):
    """
    Device-side WebSocket for receiving commands and sending results.
    Authentication: X-Device-Key in query string (?key=<raw_api_key>).
    URL: ws/device/<device_id>/commands/
    """

    async def connect(self):
        qs = parse_qs(self.scope.get("query_string", b"").decode())
        raw_key = (qs.get("key") or [None])[0]
        self.device_id = int(self.scope["url_route"]["kwargs"]["device_id"])
        if not raw_key or not await _authenticate_device_by_key(raw_key, self.device_id):
            await self.close(code=4401)
            return
        self.group = f"device_commands_{self.device_id}"
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        if hasattr(self, "group"):
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def receive_json(self, content):
        """Handle acknowledgement/result from device."""
        msg_type = content.get("type")
        command_id = content.get("command_id")
        if not command_id:
            return
        if msg_type in ("ack", "result", "completed", "failed"):
            await self._store_result(
                command_id=command_id,
                result=content.get("result", {}),
                error=content.get("error_message", ""),
                cmd_status="completed" if msg_type in ("ack", "completed", "result") else "failed",
            )

    @database_sync_to_async
    def _store_result(self, command_id: int, result: dict, error: str, cmd_status: str):
        from apps.tg.models import DeviceCommand
        from django.utils import timezone
        try:
            cmd = DeviceCommand.objects.get(pk=command_id, device_id=self.device_id)
            cmd.status = cmd_status
            cmd.result = result or {}
            cmd.error_message = error or ""
            cmd.completed_at = timezone.now()
            cmd.save(update_fields=["status", "result", "error_message", "completed_at"])
        except DeviceCommand.DoesNotExist:
            pass

    async def command_dispatch(self, event):
        """Push a command to the connected device."""
        await self.send(text_data=json.dumps({
            "type": "command",
            **event.get("command", {}),
        }))
