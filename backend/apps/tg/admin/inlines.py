from django.contrib import admin

from apps.tg.models import Asset, CompanyDeviceTypePolicy, Device, DeviceProvisioningLog


class CompanyDeviceTypePolicyInline(admin.TabularInline):
    model = CompanyDeviceTypePolicy
    extra = 0
    autocomplete_fields = ("device_type",)


class AssetInline(admin.TabularInline):
    model = Asset
    extra = 0
    fields = ("name", "asset_type", "location_label", "status")
    show_change_link = True


class DeviceInline(admin.TabularInline):
    model = Device
    extra = 0
    fields = (
        "serial_number",
        "display_name",
        "device_type",
        "onboarding_state",
        "status",
        "last_seen",
    )
    readonly_fields = ("last_seen",)
    show_change_link = True
    autocomplete_fields = ("device_type",)


class DeviceProvisioningLogInline(admin.TabularInline):
    model = DeviceProvisioningLog
    extra = 0
    can_delete = False
    max_num = 25
    ordering = ("-created_at",)
    readonly_fields = ("action", "performed_by", "details_short", "created_at")
    fields = ("created_at", "action", "performed_by", "details_short")

    @admin.display(description="Details")
    def details_short(self, obj):
        d = obj.details or {}
        s = str(d)
        return s[:120] + ("…" if len(s) > 120 else "")

    def has_add_permission(self, request, obj=None):
        return False
