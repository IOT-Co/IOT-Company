"""Cached singleton PlatformIntegrationSettings + effective values for views."""

from __future__ import annotations

from django.conf import settings
from django.core.cache import cache

CACHE_KEY = "tg:platform_integration_settings:v1"
CACHE_TTL = 60


def invalidate_platform_integration_settings_cache() -> None:
    cache.delete(CACHE_KEY)


def get_platform_integration_settings():
    from apps.tg.models import PlatformIntegrationSettings

    obj = cache.get(CACHE_KEY)
    if obj is not None:
        return obj
    obj = PlatformIntegrationSettings.load()
    cache.set(CACHE_KEY, obj, CACHE_TTL)
    return obj


def effective_iot_ingest_rate_limit_per_minute() -> int:
    s = get_platform_integration_settings()
    if s.iot_ingest_rate_limit_per_minute is not None:
        return int(s.iot_ingest_rate_limit_per_minute)
    return int(getattr(settings, "IOT_INGEST_RATE_LIMIT_PER_MINUTE", 0) or 0)


def effective_allow_device_test_telemetry() -> bool:
    s = get_platform_integration_settings()
    if s.allow_device_test_telemetry is not None:
        return bool(s.allow_device_test_telemetry)
    return bool(settings.DEBUG) or bool(
        getattr(settings, "ALLOW_DEVICE_TEST_TELEMETRY", False)
    )
