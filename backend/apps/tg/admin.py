from django.contrib import admin, messages
from django.utils.html import format_html

from apps.tg.models import (
    Alert,
    Asset,
    Company,
    Device,
    DeviceType,
    Project,
    TelemetryReading,
    ThresholdRule,
    User,
)


# ---------------------------------------------------------------------------
# User
# ---------------------------------------------------------------------------

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("email", "name", "company", "role", "is_staff", "is_superuser", "date_joined")
    list_filter = ("is_staff", "is_superuser", "role")
    search_fields = ("email", "name")
    ordering = ("email",)
    readonly_fields = ("date_joined", "last_login")


# ---------------------------------------------------------------------------
# Company
# ---------------------------------------------------------------------------

@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ("name", "project_count", "device_count")
    search_fields = ("name",)

    @admin.display(description="Projects")
    def project_count(self, obj):
        return obj.projects.count()

    @admin.display(description="Devices")
    def device_count(self, obj):
        return Device.objects.filter(project__company=obj).count()


# ---------------------------------------------------------------------------
# DeviceType
# ---------------------------------------------------------------------------

@admin.register(DeviceType)
class DeviceTypeAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "adapter_type")
    search_fields = ("name", "slug")
    ordering = ("name",)


# ---------------------------------------------------------------------------
# Asset (inline on Project)
# ---------------------------------------------------------------------------

class AssetInline(admin.TabularInline):
    model = Asset
    extra = 0
    fields = ("name", "asset_type", "location_description")
    show_change_link = True


# ---------------------------------------------------------------------------
# Device (inline on Project)
# ---------------------------------------------------------------------------

class DeviceInline(admin.TabularInline):
    model = Device
    extra = 0
    fields = ("serial_number", "display_name", "device_type", "asset", "onboarding_state", "last_seen")
    readonly_fields = ("onboarding_state", "last_seen")
    show_change_link = True


# ---------------------------------------------------------------------------
# Project
# ---------------------------------------------------------------------------

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("name", "company", "status", "device_count", "reading_count")
    list_filter = ("status", "company")
    search_fields = ("name", "company__name")
    ordering = ("company", "name")
    inlines = [AssetInline, DeviceInline]

    @admin.display(description="Devices")
    def device_count(self, obj):
        return obj.devices.count()

    @admin.display(description="Readings")
    def reading_count(self, obj):
        return TelemetryReading.objects.filter(device__project=obj).count()


# ---------------------------------------------------------------------------
# Device  (with API-key generation action)
# ---------------------------------------------------------------------------

@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = (
        "serial_number", "display_name", "project", "device_type",
        "onboarding_state", "key_status", "last_seen",
    )
    list_filter = ("onboarding_state", "project__company", "device_type")
    search_fields = ("serial_number", "display_name", "project__name")
    ordering = ("project", "serial_number")
    readonly_fields = (
        "api_key_hash", "onboarding_state", "last_seen",
        "first_seen_at", "activated_at", "created_at", "updated_at",
    )
    actions = ["generate_api_key"]

    fieldsets = (
        ("Identity", {
            "fields": ("serial_number", "display_name", "project", "asset", "device_type"),
        }),
        ("Connection", {
            "fields": ("connection_mode", "onboarding_state"),
        }),
        ("Credentials", {
            "fields": ("api_key_hash",),
            "description": (
                "Use the <strong>Generate API key</strong> action (select the device in the "
                "list → Actions dropdown) to create a new key. The plain-text key is shown "
                "once in a green banner — copy it immediately."
            ),
        }),
        ("Health", {
            "fields": ("battery", "signal_strength", "status", "last_seen", "first_seen_at", "activated_at"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    @admin.display(description="API key")
    def key_status(self, obj):
        if obj.api_key_hash:
            return format_html('<span style="color:#16a34a;font-weight:600">✓ issued</span>')
        return format_html('<span style="color:#dc2626;">✗ none</span>')

    @admin.action(description="Generate / rotate API key — plain key shown once in banner")
    def generate_api_key(self, request, queryset):
        for device in queryset:
            raw = Device.generate_api_key()
            device.set_api_key(raw)
            if device.onboarding_state in ("draft", "registered", ""):
                device.onboarding_state = "credentials_issued"
            device.save(update_fields=["api_key_hash", "onboarding_state", "updated_at"])
            self.message_user(
                request,
                format_html(
                    "<strong>{serial}</strong> — API key (copy now, shown once): "
                    "<code style='background:#f0fdf4;padding:2px 8px;border-radius:4px;"
                    "font-size:13px;letter-spacing:0.5px'>{key}</code>",
                    serial=device.serial_number,
                    key=raw,
                ),
                level=messages.SUCCESS,
            )


# ---------------------------------------------------------------------------
# ThresholdRule
# ---------------------------------------------------------------------------

@admin.register(ThresholdRule)
class ThresholdRuleAdmin(admin.ModelAdmin):
    list_display = (
        "measurement_key", "operator", "threshold_value", "severity",
        "device", "project", "company",
    )
    list_filter = ("severity", "operator", "company")
    search_fields = ("measurement_key", "device__serial_number", "project__name")


# ---------------------------------------------------------------------------
# Alert
# ---------------------------------------------------------------------------

@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ("title", "severity", "status", "device", "project", "created_at")
    list_filter = ("severity", "status", "company")
    search_fields = ("title", "device__serial_number")
    ordering = ("-created_at",)
    readonly_fields = ("created_at", "updated_at")


# ---------------------------------------------------------------------------
# TelemetryReading  (read-only inspection)
# ---------------------------------------------------------------------------

@admin.register(TelemetryReading)
class TelemetryReadingAdmin(admin.ModelAdmin):
    list_display = ("device", "timestamp", "measurements_preview", "battery", "signal_strength")
    list_filter = ("device__project__company", "device__project")
    search_fields = ("device__serial_number",)
    ordering = ("-timestamp",)
    readonly_fields = ("device", "timestamp", "measurements", "battery", "signal_strength", "raw_payload", "ingest_source", "created_at")

    def has_add_permission(self, request):
        return False

    @admin.display(description="Measurements")
    def measurements_preview(self, obj):
        parts = [f"{k}: {v}" for k, v in list((obj.measurements or {}).items())[:3]]
        return ", ".join(parts) or "—"
