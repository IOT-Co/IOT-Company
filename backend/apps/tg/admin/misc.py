from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.tg.models import (
    Alert,
    AnomalyEvent,
    AssistantQueryLog,
    AuditLog,
    CompanyDeviceTypePolicy,
    DeviceProvisioningLog,
    ExportJob,
    MonitoringNote,
    MonitoringSummary,
    PredictiveInsight,
    Report,
    ScheduledReport,
    SmartAlertMetadata,
    TelemetryReading,
    ThresholdRule,
    User,
)

from .widgets import LargeJSONWidget


@admin.register(ScheduledReport)
class ScheduledReportAdmin(admin.ModelAdmin):
    list_display = ("id", "project", "report_type", "frequency", "is_active", "next_run_at")
    list_filter = ("frequency", "is_active")


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ("email",)
    list_display = ("email", "company", "role", "is_staff", "is_active")
    search_fields = ("email", "first_name", "last_name")
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (_("Profile"), {"fields": ("first_name", "last_name", "company", "role")}),
        (
            _("Permissions"),
            {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")},
        ),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "password1", "password2", "company", "role"),
            },
        ),
    )
    filter_horizontal = ("groups", "user_permissions")


@admin.register(DeviceProvisioningLog)
class DeviceProvisioningLogAdmin(admin.ModelAdmin):
    list_display = ("id", "device", "action", "performed_by", "details_truncated", "created_at")
    list_filter = ("action", "device__project__company")
    search_fields = ("device__serial_number", "action")
    raw_id_fields = ("device", "performed_by")
    readonly_fields = ("created_at", "action", "device", "performed_by", "details")
    date_hierarchy = "created_at"

    @admin.display(description=_("Details"))
    def details_truncated(self, obj):
        d = obj.details or {}
        s = str(d)
        return s[:100] + ("…" if len(s) > 100 else "")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(CompanyDeviceTypePolicy)
class CompanyDeviceTypePolicyAdmin(admin.ModelAdmin):
    list_display = ("company", "device_type", "updated_at")
    list_filter = ("company", "device_type")
    search_fields = ("company__name", "device_type__slug")
    autocomplete_fields = ("company", "device_type")
    formfield_overrides = {
        models.JSONField: {"widget": LargeJSONWidget},
    }
    fieldsets = (
        (None, {"fields": ("company", "device_type")}),
        (
            _("Overrides"),
            {"fields": ("threshold_defaults", "ai_overrides", "feature_flags")},
        ),
    )


@admin.register(TelemetryReading)
class TelemetryReadingAdmin(admin.ModelAdmin):
    list_display = ("id", "device", "timestamp", "created_at")
    list_filter = ("ingest_source",)
    date_hierarchy = "timestamp"
    raw_id_fields = ("device",)


@admin.register(ThresholdRule)
class ThresholdRuleAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "company",
        "measurement_key",
        "operator",
        "threshold_value",
        "severity",
        "is_active",
    )
    list_filter = ("is_active", "severity", "company", "device_type", "device")
    raw_id_fields = ("company", "project", "asset", "device", "device_type")


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ("title", "severity", "status", "device", "created_at")
    list_filter = ("severity", "status")
    raw_id_fields = ("project", "asset", "device", "acknowledged_by")


@admin.register(MonitoringNote)
class MonitoringNoteAdmin(admin.ModelAdmin):
    list_display = ("id", "author", "project", "created_at")
    raw_id_fields = ("author", "project", "asset", "report")


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("id", "project", "report_type", "status", "created_at")
    list_filter = ("status", "report_type")


@admin.register(ExportJob)
class ExportJobAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "export_type", "status", "created_at")
    list_filter = ("status", "export_type")


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "action", "entity_type", "created_at")


@admin.register(AnomalyEvent)
class AnomalyEventAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "project",
        "device",
        "measurement_key",
        "anomaly_type",
        "severity",
        "detected_at",
        "status",
    )
    list_filter = ("severity", "status", "anomaly_type")
    raw_id_fields = ("project", "asset", "device")
    date_hierarchy = "detected_at"


@admin.register(PredictiveInsight)
class PredictiveInsightAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "project",
        "device",
        "measurement_key",
        "forecast_horizon",
        "risk_level",
        "generated_at",
    )
    list_filter = ("risk_level", "forecast_horizon")
    raw_id_fields = ("project", "asset", "device")


@admin.register(SmartAlertMetadata)
class SmartAlertMetadataAdmin(admin.ModelAdmin):
    list_display = ("id", "alert", "source_type", "escalation_level", "dedupe_key")
    list_filter = ("source_type",)
    raw_id_fields = ("alert",)
    search_fields = ("reasoning", "dedupe_key")


@admin.register(MonitoringSummary)
class MonitoringSummaryAdmin(admin.ModelAdmin):
    list_display = ("id", "project", "summary_type", "period_start", "period_end", "created_at")
    list_filter = ("summary_type", "created_by_system")
    raw_id_fields = ("project", "asset", "device")


@admin.register(AssistantQueryLog)
class AssistantQueryLogAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "project", "created_at")
    raw_id_fields = ("user", "project")
    search_fields = ("question", "answer")
