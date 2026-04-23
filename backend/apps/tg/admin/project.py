from django.contrib import admin
from django.db.models import Count
from django.urls import reverse
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _

from apps.tg.models import Project

from .inlines import AssetInline, DeviceInline


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "company",
        "location",
        "operational_status",
        "health_status",
        "asset_count",
        "device_count",
        "updated_at",
        "telemetry_link",
    )
    list_filter = ("operational_status", "status", "company")
    search_fields = ("name", "location", "company__name", "description")
    readonly_fields = ("created_at", "updated_at", "asset_count", "device_count", "telemetry_link")
    inlines = [AssetInline, DeviceInline]
    fieldsets = (
        (None, {"fields": ("company", "name", "location", "description")}),
        (
            _("Lifecycle"),
            {"fields": ("operational_status",)},
        ),
        (
            _("Health summary (dashboard)"),
            {
                "fields": ("status",),
                "description": "Healthy / warning / degraded — used by the customer dashboard.",
            },
        ),
        (
            _("Related counts & links"),
            {"fields": ("asset_count", "device_count", "telemetry_link")},
        ),
        (_("Timestamps"), {"fields": ("created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.annotate(
            _ac=Count("assets", distinct=True),
            _dc=Count("devices", distinct=True),
        )

    @admin.display(description="Health")
    def health_status(self, obj):
        return obj.status

    @admin.display(description="Assets")
    def asset_count(self, obj):
        return getattr(obj, "_ac", 0)

    @admin.display(description="Devices")
    def device_count(self, obj):
        return getattr(obj, "_dc", 0)

    @admin.display(description="Telemetry")
    def telemetry_link(self, obj):
        if not obj.pk:
            return "—"
        url = reverse("admin:tg_telemetryreading_changelist") + f"?device__project__id__exact={obj.pk}"
        alerts = reverse("admin:tg_alert_changelist") + f"?project__id__exact={obj.pk}"
        return format_html('<a href="{}">Readings</a> · <a href="{}">Alerts</a>', url, alerts)
