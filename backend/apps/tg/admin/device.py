import csv
import json
import logging

from django import forms
from django.conf import settings
from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django.db import models
from django.http import HttpResponse, HttpResponseRedirect
from django.template.response import TemplateResponse
from django.urls import path, reverse
from django.utils import timezone
from django.utils.html import format_html, format_html_join
from django.utils.translation import gettext_lazy as _

from apps.tg.models import Asset, Device, Project
from apps.tg.services.device_lifecycle import (
    acknowledge_device_credentials,
    issue_device_credentials,
    retire_device,
    rotate_device_credentials,
)
from apps.tg.services.provisioning import build_connection_instructions, log_provisioning_action

from .filters import DeviceHealthFilter
from .inlines import DeviceProvisioningLogInline
from .widgets import LargeJSONWidget

_logger = logging.getLogger(__name__)


class DeviceAdminForm(forms.ModelForm):
    class Meta:
        model = Device
        fields = "__all__"

    def clean(self):
        cleaned = super().clean()
        asset = cleaned.get("asset")
        project = cleaned.get("project")
        if asset and project and asset.project_id != project.pk:
            raise ValidationError(
                {"asset": _("Asset must belong to the selected project.")}
            )
        return cleaned


@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    form = DeviceAdminForm
    change_form_template = "admin/tg/device/change_form.html"
    list_display = (
        "serial_number",
        "display_name",
        "device_type",
        "company_name",
        "project",
        "asset",
        "onboarding_state",
        "status",
        "telemetry_freshness",
        "last_seen",
        "battery",
        "signal_strength",
        "activated_at",
    )
    list_filter = (
        "onboarding_state",
        "connection_mode",
        "status",
        "device_type",
        "project__company",
        "project",
        "asset",
        DeviceHealthFilter,
    )
    search_fields = (
        "serial_number",
        "display_name",
        "model_name",
        "vendor",
        "project__name",
        "project__company__name",
        "asset__name",
    )
    readonly_fields = (
        "api_key_hash",
        "has_api_key",
        "created_at",
        "updated_at",
        "retired_at",
        "effective_config_preview",
        "recent_readings_preview",
        "connection_instructions_block",
    )
    autocomplete_fields = ("project", "asset", "device_type")
    inlines = [DeviceProvisioningLogInline]
    actions = (
        "action_generate_api_key",
        "action_rotate_api_key",
        "action_acknowledge_credentials",
        "action_retire_devices",
        "action_export_csv",
        "action_bulk_assign_project",
        "action_bulk_assign_asset",
    )
    formfield_overrides = {
        models.JSONField: {"widget": LargeJSONWidget},
    }
    fieldsets = (
        (
            _("Identity"),
            {
                "fields": (
                    "serial_number",
                    "display_name",
                    "model_name",
                    "vendor",
                    "device_type",
                ),
            },
        ),
        (
            _("Integration & polling"),
            {
                "fields": ("connection_mode", "polling_config"),
                "description": _(
                    "Use connection_mode=poll with polling_config (endpoint_url, method, headers, "
                    "interval_seconds, timeout_seconds) for platform-initiated HTTP fetch. "
                    "Staff may POST device_id + payload to /api/iot/ingest/preview-normalize/ to "
                    "preview normalization without writing readings. "
                    "See apps/tg/docs/device_type_schema.md for ingest mapping."
                ),
            },
        ),
        (_("Assignment"), {"fields": ("project", "asset")}),
        (
            _("Provisioning"),
            {
                "fields": (
                    "onboarding_state",
                    "has_api_key",
                    "api_key_hash",
                    "installed_at",
                    "first_seen_at",
                    "activated_at",
                    "retired_at",
                ),
                "description": _(
                    "Issue keys via Actions or the API. Plain keys are shown once in session after generate/rotate."
                ),
            },
        ),
        (
            _("Health"),
            {"fields": ("status", "battery", "signal_strength", "last_seen")},
        ),
        (_("Metadata"), {"fields": ("metadata", "custom_config")}),
        (
            _("Connection & ingest (read-only)"),
            {
                "fields": ("connection_instructions_block",),
                "description": _("Sample payload follows the device type measurement schema."),
            },
        ),
        (
            _("Recent telemetry (read-only)"),
            {
                "fields": ("recent_readings_preview",),
            },
        ),
        (_("Effective config (read-only)"), {"fields": ("effective_config_preview",)}),
        (_("Timestamps"), {"fields": ("created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("project", "project__company", "asset", "device_type")
        )

    @admin.display(description=_("Company"))
    def company_name(self, obj):
        return obj.project.company.name if obj.project_id else "—"

    @admin.display(description=_("Telemetry"))
    def telemetry_freshness(self, obj):
        if obj.onboarding_state == "retired":
            return format_html('<span style="color:#666">{}</span>', _("retired"))
        if not obj.last_seen:
            return format_html('<span style="color:#b45309">{}</span>', _("never"))
        off_m = int(getattr(settings, "DEVICE_HEALTH_OFFLINE_AFTER_MINUTES", 90))
        stale_m = int(getattr(settings, "DEVICE_HEALTH_STALE_MINUTES", 45))
        now = timezone.now()
        from datetime import timedelta

        if obj.last_seen < now - timedelta(minutes=off_m):
            return format_html('<span style="color:#b91c1c">{}</span>', _("offline"))
        if obj.last_seen < now - timedelta(minutes=stale_m):
            return format_html('<span style="color:#b45309">{}</span>', _("stale"))
        return format_html('<span style="color:#15803d">{}</span>', _("ok"))

    @admin.display(description=_("Has API key"), boolean=True)
    def has_api_key(self, obj):
        return bool(obj.api_key_hash)

    @admin.display(description=_("Connection instructions"))
    def connection_instructions_block(self, obj: Device | None):
        if not obj or not obj.pk:
            return "—"
        req = getattr(self, "_request", None)
        if not req:
            return _("Save the device and open this page again to see the full URL.")
        data = build_connection_instructions(req, obj)
        curl = data.get("curl_example", "")
        payload = json.dumps(data.get("sample_payload", {}), indent=2)
        return format_html(
            "<pre style='white-space:pre-wrap;font-size:11px;background:#f8f9fa;padding:12px;'>"
            "<strong>URL</strong> {}\\n<strong>Headers</strong> {}\\n\\n<strong>cURL</strong>\\n{}\\n\\n<strong>Sample JSON</strong>\\n{}"
            "</pre>",
            data.get("ingest_url", ""),
            json.dumps(data.get("headers", {})),
            curl,
            payload,
        )

    @admin.display(description=_("Resolved AI + visualization (effective)"))
    def effective_config_preview(self, obj: Device | None):
        if not obj or not obj.pk:
            return "—"
        from apps.tg.services.device_type_effective import (
            effective_ai_summary,
            effective_visualization_config,
        )

        return json.dumps(
            {
                "ai_summary": effective_ai_summary(obj),
                "visualization": effective_visualization_config(obj),
            },
            indent=2,
        )

    @admin.display(description=_("Recent readings"))
    def recent_readings_preview(self, obj: Device | None):
        if not obj or not obj.pk:
            return "—"
        list_url = (
            reverse("admin:tg_telemetryreading_changelist") + f"?device__id__exact={obj.pk}"
        )
        rows = list(obj.readings.order_by("-timestamp")[:20])
        if not rows:
            return format_html(
                '<p class="help">{}</p><p><a href="{}">{}</a></p>',
                _("No readings yet."),
                list_url,
                _("Browse telemetry readings"),
            )
        body = format_html_join(
            "",
            '<div style="font-family:monospace;font-size:11px;margin-bottom:6px;">'
            "<strong>#{}</strong> {} · <code>{}</code><br/>{}</div>",
            (
                (
                    r.id,
                    r.timestamp.isoformat(),
                    r.ingest_source or "—",
                    json.dumps(r.measurements or {}, default=str)[:400],
                )
                for r in rows
            ),
        )
        return format_html(
            '{}<p style="margin-top:10px;"><a href="{}">{}</a></p>',
            body,
            list_url,
            _("View all telemetry readings for this device"),
        )

    def get_urls(self):
        urls = super().get_urls()
        return [
            path(
                "bulk-assign-project/",
                self.admin_site.admin_view(self.bulk_assign_project_view),
                name="tg_device_bulk_assign_project",
            ),
            path(
                "bulk-assign-asset/",
                self.admin_site.admin_view(self.bulk_assign_asset_view),
                name="tg_device_bulk_assign_asset",
            ),
        ] + urls

    def bulk_assign_project_view(self, request):
        ids = request.session.get("bulk_assign_device_ids") or []
        if not ids:
            self.message_user(request, _("No devices in session; use the bulk action again."), level=messages.ERROR)
            return HttpResponseRedirect(reverse("admin:tg_device_changelist"))
        if request.method == "POST":
            form = BulkProjectForm(request.POST)
            if not form.is_valid():
                context = {
                    **self.admin_site.each_context(request),
                    "title": _("Bulk assign project"),
                    "device_ids": ids,
                    "opts": self.model._meta,
                    "project_form": form,
                }
                return TemplateResponse(
                    request,
                    "admin/tg/device/bulk_assign_project.html",
                    context,
                )
            project = form.cleaned_data["project"]
            qs = Device.objects.filter(pk__in=ids)
            n = 0
            for device in qs:
                old_p = device.project_id
                if old_p == project.pk:
                    continue
                device.project = project
                device.asset = None
                device.save(update_fields=["project", "asset", "updated_at"])
                log_provisioning_action(
                    device,
                    "project_reassigned",
                    request.user,
                    {"from_project_id": old_p, "to_project_id": project.pk, "source": "admin_bulk"},
                )
                n += 1
            del request.session["bulk_assign_device_ids"]
            self.message_user(request, _("Updated %(n)s device(s).") % {"n": n})
            return HttpResponseRedirect(reverse("admin:tg_device_changelist"))
        context = {
            **self.admin_site.each_context(request),
            "title": _("Bulk assign project"),
            "device_ids": ids,
            "opts": self.model._meta,
            "project_form": BulkProjectForm(),
        }
        return TemplateResponse(
            request,
            "admin/tg/device/bulk_assign_project.html",
            context,
        )

    def bulk_assign_asset_view(self, request):
        ids = request.session.get("bulk_assign_asset_device_ids") or []
        if not ids:
            self.message_user(request, _("No devices in session; use the bulk action again."), level=messages.ERROR)
            return HttpResponseRedirect(reverse("admin:tg_device_changelist"))
        if request.method == "POST":
            form = BulkAssetForm(request.POST)
            if not form.is_valid():
                context = {
                    **self.admin_site.each_context(request),
                    "title": _("Bulk assign asset"),
                    "device_ids": ids,
                    "opts": self.model._meta,
                    "asset_form": form,
                }
                return TemplateResponse(
                    request,
                    "admin/tg/device/bulk_assign_asset.html",
                    context,
                )
            asset = form.cleaned_data["asset"]
            qs = Device.objects.filter(pk__in=ids)
            n = 0
            skipped = 0
            for device in qs:
                if device.project_id != asset.project_id:
                    skipped += 1
                    continue
                old_a = device.asset_id
                if old_a == asset.pk:
                    continue
                device.asset = asset
                device.save(update_fields=["asset", "updated_at"])
                log_provisioning_action(
                    device,
                    "asset_reassigned",
                    request.user,
                    {
                        "from_asset_id": old_a,
                        "to_asset_id": asset.pk,
                        "source": "admin_bulk",
                    },
                )
                n += 1
            del request.session["bulk_assign_asset_device_ids"]
            self.message_user(
                request,
                _("Updated %(n)s device(s); skipped %(s)s (wrong project).")
                % {"n": n, "s": skipped},
            )
            return HttpResponseRedirect(reverse("admin:tg_device_changelist"))
        context = {
            **self.admin_site.each_context(request),
            "title": _("Bulk assign asset"),
            "device_ids": ids,
            "opts": self.model._meta,
            "asset_form": BulkAssetForm(),
        }
        return TemplateResponse(
            request,
            "admin/tg/device/bulk_assign_asset.html",
            context,
        )

    def save_model(self, request, obj, form, change):
        if change:
            old = Device.objects.filter(pk=obj.pk).values("project_id", "asset_id").first()
        super().save_model(request, obj, form, change)
        if change and old:
            user = request.user
            if old["project_id"] != obj.project_id:
                log_provisioning_action(
                    obj,
                    "project_reassigned",
                    user,
                    {"from_project_id": old["project_id"], "to_project_id": obj.project_id},
                )
            old_a = old["asset_id"]
            new_a = obj.asset_id
            if old_a != new_a:
                log_provisioning_action(
                    obj,
                    "asset_reassigned",
                    user,
                    {"from_asset_id": old_a, "to_asset_id": new_a},
                )
        elif not change:
            log_provisioning_action(
                obj,
                "device_created",
                request.user,
                {"serial_number": obj.serial_number, "source": "admin"},
            )

    def changeform_view(self, request, object_id=None, form_url="", extra_context=None):
        self._request = request
        extra_context = extra_context or {}
        if object_id:
            k = request.session.pop(f"tg_device_key_{object_id}", None)
            if k:
                extra_context["one_time_device_key"] = k
                messages.warning(
                    request,
                    _("Copy the API key below now; it will not be shown again after you leave this page."),
                )
        return super().changeform_view(request, object_id, form_url, extra_context)

    def _single_device_action(self, request, queryset):
        if queryset.count() != 1:
            self.message_user(
                request,
                _("Select exactly one device for this action."),
                level=messages.ERROR,
            )
            return None
        return queryset.first()

    @admin.action(description=_("Generate API key (one device) — shown once on next page"))
    def action_generate_api_key(self, request, queryset):
        device = self._single_device_action(request, queryset)
        if not device:
            return
        raw = issue_device_credentials(device, request.user)
        request.session[f"tg_device_key_{device.pk}"] = raw
        return HttpResponseRedirect(reverse("admin:tg_device_change", args=[device.pk]))

    @admin.action(description=_("Rotate API key (one device) — shown once on next page"))
    def action_rotate_api_key(self, request, queryset):
        device = self._single_device_action(request, queryset)
        if not device:
            return
        raw = rotate_device_credentials(device, request.user)
        request.session[f"tg_device_key_{device.pk}"] = raw
        messages.warning(
            request,
            _("Previous API keys for this device stop working immediately."),
        )
        return HttpResponseRedirect(reverse("admin:tg_device_change", args=[device.pk]))

    @admin.action(description=_("Acknowledge credentials → awaiting first data (one device)"))
    def action_acknowledge_credentials(self, request, queryset):
        device = self._single_device_action(request, queryset)
        if not device:
            return
        try:
            acknowledge_device_credentials(device, request.user)
        except ValidationError as e:
            self.message_user(
                request,
                "; ".join(str(m) for m in e.messages),
                level=messages.ERROR,
            )
            return
        self.message_user(request, _("Onboarding state updated."))
        return HttpResponseRedirect(reverse("admin:tg_device_change", args=[device.pk]))

    @admin.action(description=_("Retire selected devices"))
    def action_retire_devices(self, request, queryset):
        n = 0
        for d in queryset:
            if d.onboarding_state != "retired":
                retire_device(d, request.user)
                n += 1
        self.message_user(request, _("Retired %(n)s device(s).") % {"n": n})

    @admin.action(description=_("Export selected devices as CSV"))
    def action_export_csv(self, request, queryset):
        _logger.info(
            "devices_csv_export user_id=%s count=%s",
            getattr(request.user, "pk", None),
            queryset.count(),
        )
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="devices_export.csv"'
        w = csv.writer(response)
        w.writerow(
            [
                "serial_number",
                "display_name",
                "company",
                "project",
                "asset",
                "device_type",
                "onboarding_state",
                "status",
                "last_seen",
            ]
        )
        for d in queryset.select_related("project__company", "asset", "device_type"):
            w.writerow(
                [
                    d.serial_number,
                    d.display_name,
                    d.project.company.name if d.project_id else "",
                    d.project.name if d.project_id else "",
                    d.asset.name if d.asset_id else "",
                    d.device_type.slug if d.device_type_id else "",
                    d.onboarding_state,
                    d.status,
                    d.last_seen.isoformat() if d.last_seen else "",
                ]
            )
        return response

    @admin.action(description=_("Bulk assign to project…"))
    def action_bulk_assign_project(self, request, queryset):
        ids = list(queryset.values_list("pk", flat=True))
        if not ids:
            return
        request.session["bulk_assign_device_ids"] = ids
        return HttpResponseRedirect(reverse("admin:tg_device_bulk_assign_project"))

    @admin.action(description=_("Bulk assign to asset…"))
    def action_bulk_assign_asset(self, request, queryset):
        ids = list(queryset.values_list("pk", flat=True))
        if not ids:
            return
        request.session["bulk_assign_asset_device_ids"] = ids
        return HttpResponseRedirect(reverse("admin:tg_device_bulk_assign_asset"))


class BulkProjectForm(forms.Form):
    project = forms.ModelChoiceField(
        queryset=Project.objects.select_related("company").order_by("company__name", "name"),
        label=_("Target project"),
    )


class BulkAssetForm(forms.Form):
    asset = forms.ModelChoiceField(
        queryset=Asset.objects.select_related("project", "project__company").order_by(
            "project__company__name", "project__name", "name"
        ),
        label=_("Target asset"),
    )
