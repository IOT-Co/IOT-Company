from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from apps.tg.models import PlatformIntegrationSettings


@admin.register(PlatformIntegrationSettings)
class PlatformIntegrationSettingsAdmin(admin.ModelAdmin):
    list_display = ("__str__", "public_api_base_url", "updated_at")
    readonly_fields = ("updated_at",)

    fieldsets = (
        (
            _("Public API URL"),
            {
                "fields": ("public_api_base_url",),
                "description": _(
                    "URL devices and gateways use to reach this API (HTTPS in production). "
                    "Connection instructions and curl examples use this base. "
                    "Leave blank to use the host from the current HTTP request (local dev only)."
                ),
            },
        ),
        (
            _("Ingest and test telemetry"),
            {
                "fields": ("allow_device_test_telemetry", "iot_ingest_rate_limit_per_minute"),
                "description": _(
                    "Leave overrides empty to use environment variables "
                    "(ALLOW_DEVICE_TEST_TELEMETRY, IOT_INGEST_RATE_LIMIT_PER_MINUTE)."
                ),
            },
        ),
        (_("Timestamps"), {"fields": ("updated_at",)}),
    )

    def has_add_permission(self, request):
        return not PlatformIntegrationSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
