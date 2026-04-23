"""Push telemetry and alert events to Django Channels groups."""

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer


def broadcast_telemetry(project_id: int, device_id: int, payload: dict) -> None:
    layer = get_channel_layer()
    if not layer:
        return
    message = {"type": "telemetry.event", "payload": payload}
    async_to_sync(layer.group_send)(f"project_{project_id}", message)
    async_to_sync(layer.group_send)(f"device_{device_id}", message)


def broadcast_alert(company_id: int, payload: dict) -> None:
    layer = get_channel_layer()
    if not layer:
        return
    async_to_sync(layer.group_send)(
        f"alerts_company_{company_id}",
        {"type": "alert.event", "payload": payload},
    )
