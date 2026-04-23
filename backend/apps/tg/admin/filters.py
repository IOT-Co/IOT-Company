from datetime import timedelta

from django.conf import settings
from django.contrib import admin
from django.db.models import Q
from django.utils import timezone
from django.utils.translation import gettext_lazy as _


class DeviceHealthFilter(admin.SimpleListFilter):
    title = _("connectivity / health")
    parameter_name = "tg_health"

    def lookups(self, request, model_admin):
        return (
            ("offline", _("Offline / never seen")),
            ("stale", _("Stale telemetry")),
            ("low_battery", _("Low battery")),
            ("poor_signal", _("Poor signal")),
        )

    def queryset(self, request, queryset):
        v = self.value()
        if not v:
            return queryset
        now = timezone.now()
        off_m = int(getattr(settings, "DEVICE_HEALTH_OFFLINE_AFTER_MINUTES", 90))
        stale_m = int(getattr(settings, "DEVICE_HEALTH_STALE_MINUTES", 45))
        offline_before = now - timedelta(minutes=off_m)
        stale_before = now - timedelta(minutes=stale_m)
        bat = int(getattr(settings, "DEVICE_HEALTH_BATTERY_WARNING", 20))
        sig = int(getattr(settings, "DEVICE_HEALTH_SIGNAL_WARNING", -85))
        if v == "offline":
            return queryset.filter(
                Q(last_seen__lt=offline_before) | Q(last_seen__isnull=True)
            )
        if v == "stale":
            return queryset.filter(
                Q(last_seen__lt=stale_before) | Q(last_seen__isnull=True)
            ).exclude(onboarding_state="retired")
        if v == "low_battery":
            return queryset.filter(battery__lte=bat)
        if v == "poor_signal":
            return queryset.filter(signal_strength__lt=sig)
        return queryset
