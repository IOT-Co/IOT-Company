from typing import Any, cast

from django.urls import path

from . import consumers


def _asgi(consumer_cls: type) -> Any:
    return cast(Any, consumer_cls.as_asgi())


websocket_urlpatterns = [
    path("ws/project/<int:project_id>/", _asgi(consumers.ProjectLiveConsumer)),
    path(
        "ws/device/by-serial/<str:serial>/",
        _asgi(consumers.DeviceLiveBySerialConsumer),
    ),
    path("ws/device/<int:device_id>/", _asgi(consumers.DeviceLiveConsumer)),
    path("ws/alerts/", _asgi(consumers.AlertsFeedConsumer)),
    path("ws/device/<int:device_id>/commands/", _asgi(consumers.DeviceCommandConsumer)),
]
