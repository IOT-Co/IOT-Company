import secrets

from django import forms
from django.contrib import admin
from django.core.exceptions import ValidationError
from django.db import models
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _

from apps.tg.models import DeviceType
from apps.tg.services.device_type_validate import validate_device_type_json_fields
from apps.tg.services.ingest.adapter_registry import registered_adapter_slugs

from .widgets import LargeJSONWidget


class DeviceTypeAdminForm(forms.ModelForm):
    class Meta:
        model = DeviceType
        fields = "__all__"

    def clean(self):
        data = super().clean()
        errs = validate_device_type_json_fields(
            data.get("measurement_schema"),
            data.get("visualization_config"),
            data.get("ai_config"),
            data.get("units_config"),
            data.get("default_thresholds"),
            data.get("integration_capabilities"),
        )
        if errs:
            raise ValidationError({forms.NON_FIELD_ERRORS: errs})
        return data


@admin.register(DeviceType)
class DeviceTypeAdmin(admin.ModelAdmin):
    form = DeviceTypeAdminForm
    list_display = (
        "id",
        "slug",
        "name",
        "is_active",
        "measurement_keys_summary",
        "created_at",
    )
    list_filter = ("is_active",)
    search_fields = ("slug", "name", "description")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("created_at", "registered_adapters_help")
    fieldsets = (
        (None, {"fields": ("name", "slug", "description", "is_active")}),
        (
            _("Ingest adapter"),
            {
                "fields": ("ingest_adapter", "registered_adapters_help"),
                "description": _(
                    "Default adapter for devices of this type. URL path "
                    "/api/iot/ingest/&lt;vendor&gt;/ overrides. JSON field "
                    "measurement_schema.ingest_mapping.adapter overrides per type when set."
                ),
            },
        ),
        (
            _("Measurement schema (see apps/tg/docs/device_type_schema.md)"),
            {"fields": ("measurement_schema",)},
        ),
        (_("Units"), {"fields": ("units_config",)}),
        (_("Default thresholds (template)"), {"fields": ("default_thresholds",)}),
        (_("Visualization"), {"fields": ("visualization_config",)}),
        (_("AI config"), {"fields": ("ai_config",)}),
        (
            _("Integration capabilities"),
            {
                "fields": ("integration_capabilities",),
                "description": _(
                    'Optional JSON: {"push": true, "poll": true, "bridge": true}; '
                    "empty object means all modes allowed for this type."
                ),
            },
        ),
        (_("Timestamps"), {"fields": ("created_at",)}),
    )
    formfield_overrides = {
        models.JSONField: {"widget": LargeJSONWidget},
    }
    actions = ["duplicate_selected_types", "deactivate_selected"]

    @admin.display(description=_("Registered adapter slugs"))
    def registered_adapters_help(self, obj):
        return ", ".join(registered_adapter_slugs())

    @admin.display(description="Measurement keys")
    def measurement_keys_summary(self, obj):
        ms = obj.measurement_schema or {}
        measurements = ms.get("measurements") if isinstance(ms, dict) else None
        if isinstance(measurements, list) and measurements:
            keys = []
            for m in measurements[:6]:
                if isinstance(m, dict) and m.get("key"):
                    keys.append(str(m["key"]))
            return ", ".join(keys) + ("…" if len(measurements) > 6 else "")
        if isinstance(ms, dict) and ms and "measurements" not in ms:
            return format_html('<span class="help">legacy dict keys: {}</span>', ", ".join(list(ms)[:5]))
        return "—"

    @admin.action(description=_("Duplicate selected device types (new slug)"))
    def duplicate_selected_types(self, request, queryset):
        for original in queryset:
            DeviceType.objects.create(
                slug=f"{original.slug}-{secrets.token_hex(3)}",
                name=f"{original.name} (copy)",
                description=original.description,
                ingest_adapter=original.ingest_adapter,
                measurement_schema=original.measurement_schema,
                units_config=original.units_config,
                default_thresholds=original.default_thresholds,
                visualization_config=original.visualization_config,
                ai_config=original.ai_config,
                integration_capabilities=original.integration_capabilities,
                is_active=original.is_active,
            )
        self.message_user(request, f"Duplicated {queryset.count()} type(s).")

    @admin.action(description=_("Deactivate selected device types"))
    def deactivate_selected(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(request, f"Deactivated {updated} type(s).")
