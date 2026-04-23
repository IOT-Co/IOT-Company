from datetime import timedelta

from django.conf import settings
from django.contrib import admin
from django.db.models import Count, Q
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from apps.tg.models import Company

from .inlines import CompanyDeviceTypePolicyInline


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "status",
        "is_demo",
        "project_count",
        "device_count",
        "active_device_count",
        "created_at",
    )
    list_filter = ("status", "is_demo")
    search_fields = ("name", "contact_email", "internal_notes")
    readonly_fields = (
        "created_at",
        "updated_at",
        "project_count",
        "device_count",
        "active_device_count",
    )
    inlines = [CompanyDeviceTypePolicyInline]
    fieldsets = (
        (None, {"fields": ("name", "status", "is_demo")}),
        (_("Contact"), {"fields": ("contact_email", "contact_phone")}),
        (_("Internal"), {"fields": ("internal_notes",)}),
        (_("Billing cache"), {"fields": ("billing_meta",), "classes": ("collapse",)}),
        (
            _("Counts (read-only)"),
            {"fields": ("project_count", "device_count", "active_device_count")},
        ),
        (_("Timestamps"), {"fields": ("created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        off_m = int(getattr(settings, "DEVICE_HEALTH_OFFLINE_AFTER_MINUTES", 90))
        cutoff = timezone.now() - timedelta(minutes=off_m)
        return qs.annotate(
            _pc=Count("projects", distinct=True),
            _dc=Count("projects__devices", distinct=True),
            _ac=Count(
                "projects__devices",
                filter=Q(projects__devices__last_seen__gte=cutoff),
                distinct=True,
            ),
        )

    @admin.display(description="Projects")
    def project_count(self, obj):
        return getattr(obj, "_pc", 0)

    @admin.display(description="Devices")
    def device_count(self, obj):
        return getattr(obj, "_dc", 0)

    @admin.display(description="Active devices")
    def active_device_count(self, obj):
        return getattr(obj, "_ac", 0)
