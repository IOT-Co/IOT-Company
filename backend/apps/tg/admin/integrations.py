"""
Operational models: webhooks, auth tokens, Stripe idempotency — mostly read-only in admin.
"""

from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from apps.tg.models import (
    EmailVerificationToken,
    InvitationToken,
    OutgoingWebhook,
    PasswordResetToken,
    StripeEventLog,
    WebhookDelivery,
)


class _ReadOnlyAdminMixin:
    """No add; change form is read-only; no delete (audit / security)."""

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return request.user.is_staff

    def has_delete_permission(self, request, obj=None):
        return False

    def get_readonly_fields(self, request, obj=None):
        return [f.name for f in self.model._meta.fields]


@admin.register(InvitationToken)
class InvitationTokenAdmin(_ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ("id", "email", "company", "role", "accepted_at", "expires_at", "created_at")
    list_filter = ("role",)
    search_fields = ("email", "token", "company__name")
    raw_id_fields = ("company", "invited_by")
    date_hierarchy = "created_at"


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(_ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ("id", "user", "used", "expires_at", "created_at")
    list_filter = ("used",)
    search_fields = ("token", "user__email")
    raw_id_fields = ("user",)
    date_hierarchy = "created_at"


@admin.register(EmailVerificationToken)
class EmailVerificationTokenAdmin(_ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ("id", "user", "verified", "expires_at", "created_at")
    list_filter = ("verified",)
    search_fields = ("token", "user__email")
    raw_id_fields = ("user",)
    date_hierarchy = "created_at"


@admin.register(StripeEventLog)
class StripeEventLogAdmin(_ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ("id", "stripe_event_id", "event_type", "received_at")
    search_fields = ("stripe_event_id", "event_type")
    date_hierarchy = "received_at"


@admin.register(WebhookDelivery)
class WebhookDeliveryAdmin(_ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = (
        "id",
        "webhook",
        "event_type",
        "status_code",
        "success",
        "attempt",
        "created_at",
    )
    list_filter = ("success", "event_type")
    search_fields = ("event_type", "webhook__name", "webhook__url")
    raw_id_fields = ("webhook",)
    date_hierarchy = "created_at"


@admin.register(OutgoingWebhook)
class OutgoingWebhookAdmin(admin.ModelAdmin):
    """
    Inspect endpoints; allow toggling is_active and editing name from admin without exposing
    full create flow (creation remains API/dashboard).
    """

    list_display = ("id", "company", "name", "url", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("name", "url", "company__name")
    raw_id_fields = ("company",)

    def has_add_permission(self, request):
        return False

    def get_readonly_fields(self, request, obj=None):
        if obj is None:
            return []
        fixed = [
            "company",
            "url",
            "secret",
            "event_types",
            "created_at",
            "updated_at",
        ]
        return fixed

    fieldsets = (
        (None, {"fields": ("company", "name", "url", "is_active")}),
        (_("Signing & events"), {"fields": ("secret", "event_types")}),
        (_("Timestamps"), {"fields": ("created_at", "updated_at")}),
    )
