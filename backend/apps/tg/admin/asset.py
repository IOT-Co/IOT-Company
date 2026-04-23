from django.contrib import admin
from django.db.models import Count
from django.utils.translation import gettext_lazy as _

from apps.tg.models import Asset


@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "project",
        "company_name",
        "asset_type",
        "location_label",
        "device_count",
        "status",
        "updated_at",
    )
    list_filter = ("status", "project__company", "project")
    search_fields = (
        "name",
        "asset_type",
        "location_label",
        "asset_notes",
        "project__name",
        "project__company__name",
    )
    autocomplete_fields = ("project",)
    readonly_fields = ("created_at", "updated_at", "device_count")
    fieldsets = (
        (None, {"fields": ("project", "name", "asset_type", "status")}),
        (_("Location"), {"fields": ("location_label", "latitude", "longitude")}),
        (_("Notes"), {"fields": ("asset_notes",)}),
        (_("Counts"), {"fields": ("device_count",)}),
        (_("Timestamps"), {"fields": ("created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related("project", "project__company").annotate(
            _dc=Count("devices", distinct=True),
        )

    @admin.display(description="Company")
    def company_name(self, obj):
        return obj.project.company.name if obj.project_id else "—"

    @admin.display(description="Devices")
    def device_count(self, obj):
        return getattr(obj, "_dc", 0)
