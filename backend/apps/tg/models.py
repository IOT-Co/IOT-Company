import hashlib
import secrets

from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from apps.tg.services.dashboard_layout import default_dashboard_layout


# ---------------------------------------------------------------------------
# Soft-delete infrastructure
# ---------------------------------------------------------------------------

class SoftDeleteQuerySet(models.QuerySet):
    def active(self):
        return self.filter(is_deleted=False)

    def soft_delete(self):
        return self.update(is_deleted=True, deleted_at=timezone.now())

    def restore(self):
        return self.update(is_deleted=False, deleted_at=None)


class SoftDeleteManager(models.Manager):
    """Default manager that filters out soft-deleted rows."""

    def get_queryset(self):
        return SoftDeleteQuerySet(self.model, using=self._db).filter(is_deleted=False)

    def including_deleted(self):
        return SoftDeleteQuerySet(self.model, using=self._db)

    def only_deleted(self):
        return SoftDeleteQuerySet(self.model, using=self._db).filter(is_deleted=True)


class SoftDeleteModel(models.Model):
    """Abstract mixin providing is_deleted / deleted_at and a soft_delete() helper."""

    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(null=True, blank=True)

    objects = SoftDeleteManager()
    all_objects = models.Manager()  # bypass soft-delete for admin/migrations

    class Meta:
        abstract = True

    def soft_delete(self):
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.save(update_fields=["is_deleted", "deleted_at"])

    def restore(self):
        self.is_deleted = False
        self.deleted_at = None
        self.save(update_fields=["is_deleted", "deleted_at"])


def default_notification_preferences():
    return {
        "email_alerts": True,
        "sms_alerts": False,
        "critical_only_email": False,
        "daily_summary_email": False,
        "weekly_report_email": False,
    }


def default_report_preferences():
    return {
        "default_project_id": None,
        "scheduled_report_email": "",
    }


def default_recipient_emails_list():
    return []


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("The email must be set")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self.create_user(email, password, **extra_fields)


COMPANY_STATUS_CHOICES = (
    ("active", "Active"),
    ("suspended", "Suspended"),
)


class Company(SoftDeleteModel):
    name = models.CharField(max_length=255)
    contact_email = models.EmailField(blank=True, default="")
    contact_phone = models.CharField(max_length=64, blank=True, default="")
    status = models.CharField(
        max_length=32,
        choices=COMPANY_STATUS_CHOICES,
        default="active",
        db_index=True,
        help_text="Customer account lifecycle (separate from project health).",
    )
    internal_notes = models.TextField(
        blank=True,
        default="",
        help_text="Internal-only notes for operations and support.",
    )
    is_demo = models.BooleanField(
        default=False,
        help_text="Sales/demo tenant: UI may show demo ribbon and preloaded data.",
    )
    billing_meta = models.JSONField(
        default=dict,
        blank=True,
        help_text=(
            "Stripe customer/subscription cache, invoice summaries for billing UI. "
            "Updated by /api/billing/stripe-webhook/ when STRIPE_WEBHOOK_SECRET is set."
        ),
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class User(AbstractUser):
    objects = UserManager()
    username = None
    email = models.EmailField("email address", unique=True)
    email_verified = models.BooleanField(
        default=False,
        help_text="Set to True once the user confirms their email address.",
    )
    company = models.ForeignKey(
        Company,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="users",
    )
    role = models.CharField(
        max_length=32,
        choices=[
            ("owner", "Owner"),
            ("engineer", "Engineer"),
            ("project_manager", "Project manager"),
            ("consultant", "Consultant"),
            ("viewer", "Viewer"),
        ],
        default="engineer",
    )
    dashboard_layout = models.JSONField(default=default_dashboard_layout, blank=True)
    notification_preferences = models.JSONField(
        default=default_notification_preferences,
        blank=True,
        help_text="email_alerts, sms_alerts, critical_only_email, daily_summary_email, weekly_report_email",
    )
    report_preferences = models.JSONField(
        default=default_report_preferences,
        blank=True,
        help_text="default_project_id, scheduled_report_email",
    )
    onboarding_dismissed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When set, dashboard may hide the onboarding checklist.",
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    class Meta:
        ordering = ["email"]

    def __str__(self):
        return self.email


PROJECT_OPERATIONAL_STATUS_CHOICES = (
    ("active", "Active"),
    ("on_hold", "On hold"),
    ("completed", "Completed"),
    ("archived", "Archived"),
)


class Project(SoftDeleteModel):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name="projects")
    name = models.CharField(max_length=255)
    location = models.CharField(max_length=255, blank=True)
    operational_status = models.CharField(
        max_length=32,
        choices=PROJECT_OPERATIONAL_STATUS_CHOICES,
        default="active",
        db_index=True,
        help_text="Project lifecycle for ops (planning, archive). Not the same as health status.",
    )
    status = models.CharField(
        max_length=32,
        choices=[
            ("healthy", "Healthy"),
            ("warning", "Warning"),
            ("degraded", "Degraded"),
        ],
        default="healthy",
        help_text="Aggregated health signal for dashboard (healthy / warning / degraded).",
    )
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        unique_together = [["company", "name"]]

    def __str__(self):
        return f"{self.name} ({self.company})"


class Asset(SoftDeleteModel):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="assets")
    name = models.CharField(max_length=255)
    asset_type = models.CharField(max_length=128, blank=True)
    location_label = models.CharField(
        max_length=512,
        blank=True,
        default="",
        help_text="Human-readable location (site, structure, chainage).",
    )
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    status = models.CharField(max_length=32, default="active")
    asset_notes = models.TextField(
        blank=True,
        default="",
        help_text="Field notes for this asset (not monitoring discussion threads).",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        unique_together = [["project", "name"]]

    def __str__(self):
        return self.name


class DeviceType(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=128)
    description = models.TextField(blank=True)
    ingest_adapter = models.CharField(
        max_length=64,
        default="generic_http",
        db_index=True,
        help_text=(
            "Ingest adapter slug: generic_http, shelly, dragino, milesight, … "
            "URL /api/iot/ingest/<vendor>/ and ingest_mapping.adapter override this."
        ),
    )
    measurement_schema = models.JSONField(
        default=dict,
        help_text="v1: schema_version, measurements[], ingest_validation_mode. See apps/tg/docs/device_type_schema.md",
    )
    units_config = models.JSONField(
        default=dict,
        blank=True,
        help_text="Units and labels per measurement key for UI and docs.",
    )
    default_thresholds = models.JSONField(
        default=dict,
        blank=True,
        help_text="Template threshold hints (not auto-applied as ThresholdRule rows).",
    )
    visualization_config = models.JSONField(
        default=dict,
        blank=True,
        help_text="v1: series[] with measurement_key, chart, title, y_axis_label. See device_type_schema.md",
    )
    ai_config = models.JSONField(
        default=dict,
        blank=True,
        help_text="v1: measurement_keys, forecast_horizons, per_key anomaly params. See device_type_schema.md",
    )
    integration_capabilities = models.JSONField(
        default=dict,
        blank=True,
        help_text='Optional: {"push": true, "poll": true, "bridge": true}; empty means all modes allowed.',
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


DEVICE_CONNECTION_MODES = (
    ("push", "Push (device/gateway HTTP to platform)"),
    ("poll", "Poll (platform fetches device HTTP)"),
    ("bridge", "Bridge (edge agent forwards to platform)"),
)

DEVICE_ONBOARDING_STATES = (
    ("draft", "Draft"),
    ("registered", "Registered"),
    ("credentials_issued", "Credentials issued"),
    ("awaiting_first_data", "Awaiting first data"),
    ("active", "Active"),
    ("offline", "Offline"),
    ("retired", "Retired"),
)


class DeviceProvisioningLog(models.Model):
    """Audit trail for provisioning and lifecycle actions."""

    device = models.ForeignKey(
        "Device", on_delete=models.CASCADE, related_name="provisioning_logs"
    )
    action = models.CharField(
        max_length=64,
        db_index=True,
        help_text="e.g. device_created, key_generated, key_rotated, first_telemetry, retired",
    )
    performed_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="device_provisioning_actions",
    )
    details = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.device_id} {self.action}"


class CompanyDeviceTypePolicy(models.Model):
    """Per-tenant overrides for a device type (threshold templates, AI, feature flags)."""

    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="device_type_policies"
    )
    device_type = models.ForeignKey(
        DeviceType, on_delete=models.CASCADE, related_name="company_policies"
    )
    threshold_defaults = models.JSONField(
        default=dict,
        blank=True,
        help_text="Template JSON for ops / future automation (not auto-applied as ThresholdRule rows).",
    )
    ai_overrides = models.JSONField(
        default=dict,
        blank=True,
        help_text="Deep-merge over DeviceType.ai_config for this company.",
    )
    feature_flags = models.JSONField(
        default=dict,
        blank=True,
        help_text='e.g. {"ai_anomaly": true, "ai_predictive": true}',
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["company", "device_type"]
        unique_together = [["company", "device_type"]]

    def __str__(self):
        return f"{self.company} / {self.device_type.slug}"


class Device(SoftDeleteModel):
    serial_number = models.CharField(max_length=64, unique=True, db_index=True)
    display_name = models.CharField(max_length=255, blank=True)
    model_name = models.CharField(max_length=128, blank=True)
    vendor = models.CharField(
        max_length=64,
        blank=True,
        default="",
        db_index=True,
        help_text="Optional vendor label for ops/audit; ingest adapter is chosen from device type / mapping.",
    )
    connection_mode = models.CharField(
        max_length=16,
        choices=DEVICE_CONNECTION_MODES,
        default="push",
        db_index=True,
        help_text="How telemetry reaches TESTOGAUGE: push webhook, scheduled poll, or bridge agent.",
    )
    polling_config = models.JSONField(
        default=dict,
        blank=True,
        help_text=(
            "When connection_mode=poll: endpoint_url, method (GET), headers, interval_seconds, "
            "timeout_seconds. Do not store long-lived secrets in plaintext."
        ),
    )
    device_type = models.ForeignKey(DeviceType, on_delete=models.PROTECT, related_name="devices")
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="devices")
    asset = models.ForeignKey(
        Asset, null=True, blank=True, on_delete=models.SET_NULL, related_name="devices"
    )
    api_key_hash = models.CharField(
        max_length=128,
        editable=False,
        blank=True,
        null=True,
        help_text="SHA-256 of device API key; empty until credentials are issued in admin or API.",
    )
    onboarding_state = models.CharField(
        max_length=32,
        choices=DEVICE_ONBOARDING_STATES,
        default="registered",
        db_index=True,
        help_text=(
            "draft → registered (physical device recorded) → credentials_issued → "
            "awaiting_first_data → active (first telemetry) / offline / retired. "
            "HTTP ingest only promotes to active from registered, credentials_issued, "
            "awaiting_first_data, offline, or active; draft/retired and missing API key are rejected."
        ),
    )
    battery = models.PositiveSmallIntegerField(null=True, blank=True)
    signal_strength = models.SmallIntegerField(null=True, blank=True)
    status = models.CharField(max_length=32, default="offline")
    last_seen = models.DateTimeField(null=True, blank=True)
    installed_at = models.DateTimeField(null=True, blank=True)
    first_seen_at = models.DateTimeField(null=True, blank=True)
    activated_at = models.DateTimeField(null=True, blank=True)
    retired_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the device was retired (no longer accepting telemetry).",
    )
    metadata = models.JSONField(default=dict, blank=True)
    tags = models.JSONField(
        default=list,
        blank=True,
        help_text="Free-form string tags for filtering and search (e.g. ['bridge-sensor', 'zone-a']).",
    )
    custom_config = models.JSONField(
        default=dict,
        blank=True,
        help_text="Per-device overrides for ai / visualization (merged after type + company policy).",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["serial_number"]

    def __str__(self):
        return self.serial_number

    def clean(self):
        super().clean()
        if self.asset_id and self.project_id and self.asset.project_id != self.project_id:
            raise ValidationError(
                {"asset": "Asset must belong to the selected project."}
            )

    @staticmethod
    def hash_api_key(raw: str) -> str:
        return hashlib.sha256(raw.encode()).hexdigest()

    @classmethod
    def generate_api_key(cls) -> str:
        return secrets.token_urlsafe(32)

    def set_api_key(self, raw: str) -> None:
        self.api_key_hash = self.hash_api_key(raw)


class TelemetryReading(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="readings")
    timestamp = models.DateTimeField(db_index=True)
    measurements = models.JSONField(default=dict)
    battery = models.PositiveSmallIntegerField(null=True, blank=True)
    signal_strength = models.SmallIntegerField(null=True, blank=True)
    raw_payload = models.JSONField(default=dict, blank=True)
    ingest_source = models.CharField(max_length=32, default="http")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Reading {self.device_id} @ {self.timestamp}"

    class Meta:
        ordering = ["-timestamp"]
        indexes = [
            models.Index(fields=["device", "-timestamp"]),
        ]


class ThresholdRule(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name="threshold_rules")
    project = models.ForeignKey(
        Project, null=True, blank=True, on_delete=models.CASCADE, related_name="threshold_rules"
    )
    asset = models.ForeignKey(
        Asset, null=True, blank=True, on_delete=models.CASCADE, related_name="threshold_rules"
    )
    device = models.ForeignKey(
        Device, null=True, blank=True, on_delete=models.CASCADE, related_name="threshold_rules"
    )
    device_type = models.ForeignKey(
        DeviceType, null=True, blank=True, on_delete=models.CASCADE, related_name="threshold_rules"
    )
    measurement_key = models.CharField(max_length=64)
    operator = models.CharField(
        max_length=8,
        choices=[
            ("gt", ">"),
            ("gte", ">="),
            ("lt", "<"),
            ("lte", "<="),
            ("eq", "=="),
        ],
    )
    threshold_value = models.FloatField()
    severity = models.CharField(
        max_length=16,
        choices=[
            ("info", "Info"),
            ("warning", "Warning"),
            ("critical", "Critical"),
        ],
        default="warning",
    )
    is_active = models.BooleanField(default=True, db_index=True)
    dedupe_window_seconds = models.PositiveIntegerField(
        default=900,
        help_text="Skip new alert if same device/key/new alert exists within this window.",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ThresholdRule {self.measurement_key} {self.operator} {self.threshold_value} [{self.severity}]"

    class Meta:
        ordering = ["-created_at"]


class Alert(SoftDeleteModel):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name="alerts")
    project = models.ForeignKey(
        Project, null=True, blank=True, on_delete=models.CASCADE, related_name="alerts"
    )
    asset = models.ForeignKey(
        Asset, null=True, blank=True, on_delete=models.CASCADE, related_name="alerts"
    )
    device = models.ForeignKey(
        Device, null=True, blank=True, on_delete=models.CASCADE, related_name="alerts"
    )
    severity = models.CharField(max_length=16, db_index=True)
    title = models.CharField(max_length=255)
    message = models.TextField(blank=True)
    measurement_key = models.CharField(max_length=64, blank=True)
    actual_value = models.FloatField(null=True, blank=True)
    threshold_value = models.FloatField(null=True, blank=True)
    status = models.CharField(
        max_length=16,
        choices=[
            ("new", "New"),
            ("acknowledged", "Acknowledged"),
            ("resolved", "Resolved"),
        ],
        default="new",
        db_index=True,
    )
    acknowledged_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="alerts_acknowledged",
    )
    acknowledged_at = models.DateTimeField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    resolved_by = models.ForeignKey(
        "User",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="alerts_resolved",
    )
    assigned_to = models.ForeignKey(
        "User",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="alerts_assigned",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Alert [{self.severity}] {self.title} ({self.status})"

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["company", "status", "severity"], name="alert_co_status_sev_idx"),
        ]


class AlertComment(SoftDeleteModel):
    """Threaded comment on an Alert for team collaboration."""

    alert = models.ForeignKey(Alert, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(
        User, null=True, on_delete=models.SET_NULL, related_name="alert_comments"
    )
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"Comment on alert {self.alert_id} by {self.author_id}"


class NotificationChannel(models.Model):
    """Company-level notification channel (Slack, MS Teams, email, SMS) with severity filtering."""

    CHANNEL_TYPES = [
        ("slack", "Slack"),
        ("msteams", "MS Teams"),
        ("email", "Email"),
        ("sms", "SMS"),
    ]

    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="notification_channels"
    )
    name = models.CharField(max_length=128)
    channel_type = models.CharField(max_length=16, choices=CHANNEL_TYPES, db_index=True)
    webhook_url = models.URLField(
        max_length=512,
        blank=True,
        help_text="Incoming webhook URL for Slack/Teams. Leave blank for email/SMS channels.",
    )
    filters = models.JSONField(
        default=dict,
        blank=True,
        help_text='e.g. {"min_severity": "warning", "source_types": ["threshold","anomaly"]}',
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.channel_type}) — {self.company}"


COMMAND_STATUS_CHOICES = [
    ("pending", "Pending"),
    ("sent", "Sent"),
    ("acknowledged", "Acknowledged"),
    ("completed", "Completed"),
    ("failed", "Failed"),
    ("timed_out", "Timed out"),
]


class DeviceCommand(models.Model):
    """A command issued to a device via WebSocket push or polling queue."""

    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="commands")
    issued_by = models.ForeignKey(
        User, null=True, on_delete=models.SET_NULL, related_name="device_commands"
    )
    method = models.CharField(
        max_length=64,
        help_text='e.g. "restart", "set_interval", "get_info"',
    )
    params = models.JSONField(default=dict, blank=True)
    status = models.CharField(
        max_length=16,
        choices=COMMAND_STATUS_CHOICES,
        default="pending",
        db_index=True,
    )
    result = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="If not acknowledged by this time, mark timed_out.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["device", "status", "-created_at"],
                name="devcmd_dev_status_idx",
            ),
        ]

    def __str__(self):
        return f"Command {self.method} → {self.device_id} [{self.status}]"


class DataRetentionPolicy(models.Model):
    """Per-company (and optional per-device-type) TTL policy for TelemetryReading rows."""

    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="retention_policies"
    )
    device_type = models.ForeignKey(
        DeviceType,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="retention_policies",
        help_text="Null = applies to all device types for this company.",
    )
    retention_days = models.PositiveIntegerField(
        help_text="TelemetryReading rows older than this many days will be deleted."
    )
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        User,
        null=True,
        on_delete=models.SET_NULL,
        related_name="retention_policies_created",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["company", "device_type"]
        unique_together = [["company", "device_type"]]

    def __str__(self):
        scope = self.device_type.slug if self.device_type_id else "all types"
        return f"{self.company} — {scope} — {self.retention_days}d"


class ScheduledReport(models.Model):
    """User-defined schedule to enqueue Report rows (Celery generates files)."""

    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="scheduled_reports"
    )
    created_by = models.ForeignKey(
        "User", on_delete=models.CASCADE, related_name="scheduled_reports_created"
    )
    project = models.ForeignKey(
        Project, on_delete=models.CASCADE, related_name="scheduled_reports"
    )
    report_type = models.CharField(max_length=64, default="monitoring_summary")
    frequency = models.CharField(
        max_length=16,
        choices=[
            ("daily", "Daily"),
            ("weekly", "Weekly"),
            ("monthly", "Monthly"),
        ],
        default="weekly",
    )
    filters = models.JSONField(default=dict, blank=True)
    recipient_emails = models.JSONField(
        default=default_recipient_emails_list,
        blank=True,
        help_text="List of email strings for future outbound delivery.",
    )
    is_active = models.BooleanField(default=True)
    last_run_at = models.DateTimeField(null=True, blank=True)
    next_run_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"ScheduledReport {self.report_type} {self.frequency} — {self.project}"

    class Meta:
        ordering = ["-created_at"]


class MonitoringNote(models.Model):
    project = models.ForeignKey(
        Project, null=True, blank=True, on_delete=models.CASCADE, related_name="notes"
    )
    asset = models.ForeignKey(
        Asset, null=True, blank=True, on_delete=models.CASCADE, related_name="notes"
    )
    report = models.ForeignKey(
        "Report", null=True, blank=True, on_delete=models.CASCADE, related_name="note_entries"
    )
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name="monitoring_notes")
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Note by {self.author_id} on {self.project or self.asset}"

    class Meta:
        ordering = ["-created_at"]


def report_upload_to(instance: "Report", filename: str) -> str:
    return f"reports/{instance.project_id}/{timezone.now():%Y%m%d}_{filename}"


class Report(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="reports")
    report_type = models.CharField(max_length=64, default="monitoring_summary")
    generated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="reports")
    parameters = models.JSONField(default=dict, blank=True)
    file = models.FileField(upload_to=report_upload_to, blank=True, null=True)
    status = models.CharField(
        max_length=16,
        choices=[
            ("pending", "Pending"),
            ("ready", "Ready"),
            ("failed", "Failed"),
        ],
        default="pending",
    )
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report {self.report_type} [{self.status}] — {self.project}"

    class Meta:
        ordering = ["-created_at"]


def csv_upload_to(instance: "UploadedTelemetryFile", filename: str) -> str:
    return f"telemetry_uploads/{instance.company_id}/{timezone.now():%Y%m%d}/{filename}"


class UploadedTelemetryFile(models.Model):
    """User-uploaded CSV telemetry file with AI-powered structured analysis."""

    PARSE_STATUS = [("pending", "Pending"), ("ok", "OK"), ("error", "Error")]
    ANALYSIS_STATUS = [
        ("pending", "Pending"),
        ("running", "Running"),
        ("ready", "Ready"),
        ("failed", "Failed"),
    ]

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name="telemetry_uploads")
    uploaded_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="telemetry_uploads"
    )
    original_filename = models.CharField(max_length=255)
    file = models.FileField(upload_to=csv_upload_to)
    device = models.ForeignKey(
        "Device", on_delete=models.SET_NULL, null=True, blank=True, related_name="telemetry_uploads"
    )
    asset = models.ForeignKey(
        "Asset", on_delete=models.SET_NULL, null=True, blank=True, related_name="telemetry_uploads"
    )
    project = models.ForeignKey(
        "Project", on_delete=models.SET_NULL, null=True, blank=True, related_name="telemetry_uploads"
    )
    row_count = models.PositiveIntegerField(null=True, blank=True)
    column_names = models.JSONField(default=list, blank=True)
    parse_status = models.CharField(max_length=16, choices=PARSE_STATUS, default="pending")
    parse_notes = models.TextField(blank=True)
    analysis_status = models.CharField(max_length=16, choices=ANALYSIS_STATUS, default="pending")
    analysis = models.JSONField(null=True, blank=True)
    analysis_model = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Upload {self.original_filename} [{self.parse_status}]"

    class Meta:
        ordering = ["-created_at"]


def export_upload_to(instance: "ExportJob", filename: str) -> str:
    return f"exports/{instance.user_id}/{timezone.now():%Y%m%d_%H%M%S}_{filename}"


class ExportJob(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="export_jobs")
    export_type = models.CharField(max_length=16)  # csv, xlsx, pdf
    filters = models.JSONField(default=dict, blank=True)
    status = models.CharField(
        max_length=16,
        choices=[
            ("pending", "Pending"),
            ("processing", "Processing"),
            ("ready", "Ready"),
            ("failed", "Failed"),
        ],
        default="pending",
    )
    output_file = models.FileField(upload_to=export_upload_to, blank=True, null=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ExportJob {self.export_type} [{self.status}] user={self.user_id}"

    class Meta:
        ordering = ["-created_at"]


class AuditLog(models.Model):
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)
    action = models.CharField(max_length=64)
    entity_type = models.CharField(max_length=64, blank=True)
    entity_id = models.CharField(max_length=64, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"AuditLog {self.action} {self.entity_type}#{self.entity_id}"

    class Meta:
        ordering = ["-created_at"]


class AnomalyEvent(models.Model):
    """Statistical anomaly on a device measurement stream (Phase 1: rule/stat based)."""

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="anomaly_events")
    asset = models.ForeignKey(
        Asset, null=True, blank=True, on_delete=models.CASCADE, related_name="anomaly_events"
    )
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="anomaly_events")
    measurement_key = models.CharField(max_length=64, db_index=True)
    anomaly_type = models.CharField(max_length=64, db_index=True)
    severity = models.CharField(
        max_length=16,
        choices=[
            ("info", "Info"),
            ("warning", "Warning"),
            ("critical", "Critical"),
        ],
        default="warning",
    )
    confidence_score = models.FloatField(
        default=0.0, help_text="0–1 relative confidence in the detection."
    )
    actual_value = models.FloatField(null=True, blank=True)
    baseline_value = models.FloatField(null=True, blank=True)
    deviation_score = models.FloatField(null=True, blank=True)
    summary = models.TextField(blank=True)
    detected_at = models.DateTimeField(db_index=True)
    status = models.CharField(
        max_length=16,
        choices=[
            ("open", "Open"),
            ("acknowledged", "Acknowledged"),
            ("dismissed", "Dismissed"),
        ],
        default="open",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"AnomalyEvent {self.anomaly_type} [{self.severity}] device={self.device_id}"

    class Meta:
        ordering = ["-detected_at"]
        indexes = [
            models.Index(fields=["project", "-detected_at"]),
            models.Index(fields=["device", "measurement_key", "-detected_at"]),
        ]


class PredictiveInsight(models.Model):
    """Deterministic trend projection / threshold proximity (not a guarantee)."""

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="predictive_insights")
    asset = models.ForeignKey(
        Asset, null=True, blank=True, on_delete=models.CASCADE, related_name="predictive_insights"
    )
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="predictive_insights")
    measurement_key = models.CharField(max_length=64, db_index=True)
    forecast_horizon = models.CharField(
        max_length=16,
        help_text='e.g. "24h", "7d", "30d"',
    )
    current_value = models.FloatField(null=True, blank=True)
    projected_value = models.FloatField(null=True, blank=True)
    projected_threshold = models.FloatField(null=True, blank=True)
    risk_level = models.CharField(
        max_length=16,
        choices=[
            ("stable", "Stable"),
            ("watch", "Watch"),
            ("at_risk", "At risk"),
        ],
        default="stable",
    )
    confidence_score = models.FloatField(default=0.0)
    explanation = models.TextField(blank=True)
    generated_at = models.DateTimeField(db_index=True)

    def __str__(self):
        return f"PredictiveInsight {self.measurement_key} {self.forecast_horizon} [{self.risk_level}]"

    class Meta:
        ordering = ["-generated_at"]
        indexes = [
            models.Index(fields=["project", "-generated_at"]),
            models.Index(fields=["device", "measurement_key", "-generated_at"]),
        ]


class SmartAlertMetadata(models.Model):
    """Explains how an Alert was produced (threshold vs anomaly vs predictive, etc.)."""

    alert = models.OneToOneField(Alert, on_delete=models.CASCADE, related_name="smart_metadata")
    source_type = models.CharField(
        max_length=32,
        choices=[
            ("threshold", "Threshold"),
            ("anomaly", "Anomaly"),
            ("predictive", "Predictive"),
            ("device_health", "Device health"),
        ],
        db_index=True,
    )
    reasoning = models.TextField(blank=True)
    dedupe_key = models.CharField(max_length=256, blank=True, db_index=True)
    escalation_level = models.PositiveSmallIntegerField(default=0)

    def __str__(self):
        return f"SmartAlertMetadata {self.source_type} → alert={self.alert_id}"

    class Meta:
        verbose_name_plural = "Smart alert metadata"


class MonitoringSummary(models.Model):
    """Stored deterministic (or future LLM) monitoring narrative."""

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="monitoring_summaries")
    asset = models.ForeignKey(
        Asset, null=True, blank=True, on_delete=models.CASCADE, related_name="monitoring_summaries"
    )
    device = models.ForeignKey(
        Device, null=True, blank=True, on_delete=models.CASCADE, related_name="monitoring_summaries"
    )
    period_start = models.DateTimeField()
    period_end = models.DateTimeField()
    summary_type = models.CharField(
        max_length=32,
        help_text='e.g. "project", "weekly", "monthly", "device", "asset", "date_range"',
    )
    generated_text = models.TextField()
    created_by_system = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"MonitoringSummary {self.summary_type} {self.project} ({self.period_start:%Y-%m-%d})"

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Monitoring summaries"


class AssistantQueryLog(models.Model):
    """Audit trail for dashboard assistant and other AI endpoints."""

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="assistant_queries")
    project = models.ForeignKey(
        Project, null=True, blank=True, on_delete=models.SET_NULL, related_name="assistant_queries"
    )
    question = models.TextField()
    answer = models.TextField()
    llm_model = models.CharField(max_length=64, blank=True)
    prompt_tokens = models.PositiveIntegerField(null=True, blank=True)
    completion_tokens = models.PositiveIntegerField(null=True, blank=True)
    feature = models.CharField(
        max_length=32,
        blank=True,
        help_text="assistant, summary, alert_explain, report_draft, …",
    )
    had_error = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"AssistantQuery user={self.user_id} [{self.feature or 'assistant'}]"

    class Meta:
        ordering = ["-created_at"]


class PlatformIntegrationSettings(models.Model):
    """
    Singleton (pk=1): public URLs and ingest toggles editable in admin.
    Secrets stay in environment variables.
    """

    public_api_base_url = models.URLField(
        max_length=512,
        blank=True,
        help_text=(
            "Base URL devices use to reach this API (e.g. https://api.example.com). "
            "Ingest instructions use {base}/api/iot/ingest/. Leave empty to use the "
            "current request host (fine for local dev only)."
        ),
    )
    allow_device_test_telemetry = models.BooleanField(
        null=True,
        blank=True,
        help_text=(
            "Override for POST …/send-test-telemetry/. Empty = use DEBUG and "
            "ALLOW_DEVICE_TEST_TELEMETRY from the environment."
        ),
    )
    iot_ingest_rate_limit_per_minute = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text=(
            "Max ingest POSTs per minute per IP+device bucket. 0 = disabled. "
            "Empty = use IOT_INGEST_RATE_LIMIT_PER_MINUTE from the environment."
        ),
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Platform integration"
        verbose_name_plural = "Platform integration"

    def __str__(self):
        return "Platform integration"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)
        from apps.tg.services.platform_integration_settings import (
            invalidate_platform_integration_settings_cache,
        )

        invalidate_platform_integration_settings_cache()

    @classmethod
    def load(cls):
        return cls.objects.get_or_create(pk=1)[0]


class InvitationToken(models.Model):
    """Email invitation for a user to join a company."""

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name="invitations")
    invited_by = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="sent_invitations"
    )
    email = models.EmailField(db_index=True)
    role = models.CharField(max_length=32, default="engineer")
    token = models.CharField(max_length=128, unique=True, db_index=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Invite {self.email} → {self.company}"

    @property
    def is_expired(self) -> bool:
        return timezone.now() > self.expires_at

    @property
    def is_pending(self) -> bool:
        return self.accepted_at is None and not self.is_expired


class PasswordResetToken(models.Model):
    """One-time password reset token sent via email."""

    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="password_reset_tokens"
    )
    token = models.CharField(max_length=128, unique=True, db_index=True)
    used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"PasswordResetToken user={self.user_id} [{'used' if self.used else 'active'}]"

    @property
    def is_valid(self) -> bool:
        return not self.used and timezone.now() <= self.expires_at


class OutgoingWebhook(models.Model):
    """Company-configured outgoing webhook endpoint for platform events."""

    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="outgoing_webhooks"
    )
    name = models.CharField(max_length=128)
    url = models.URLField(max_length=512)
    secret = models.CharField(
        max_length=256,
        blank=True,
        help_text="Optional HMAC-SHA256 signing secret; sent as X-Testogauge-Signature header.",
    )
    event_types = models.JSONField(
        default=list,
        blank=True,
        help_text='e.g. ["alert.created", "alert.resolved"]. Empty = all events.',
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.company})"


class WebhookDelivery(models.Model):
    """Delivery attempt log for an OutgoingWebhook."""

    webhook = models.ForeignKey(
        OutgoingWebhook, on_delete=models.CASCADE, related_name="deliveries"
    )
    event_type = models.CharField(max_length=64)
    payload = models.JSONField(default=dict)
    status_code = models.PositiveSmallIntegerField(null=True, blank=True)
    response_body = models.TextField(blank=True)
    success = models.BooleanField(default=False)
    attempt = models.PositiveSmallIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"WebhookDelivery {self.event_type} [{self.status_code}] attempt={self.attempt}"

    class Meta:
        ordering = ["-created_at"]


class StripeEventLog(models.Model):
    """
    Idempotency record for processed Stripe webhook events.
    Before processing any event, check that stripe_event_id does not already exist.
    """

    stripe_event_id = models.CharField(max_length=255, unique=True, db_index=True)
    event_type = models.CharField(max_length=128, blank=True)
    received_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-received_at"]

    def __str__(self):
        return f"{self.stripe_event_id} ({self.event_type})"


class EmailVerificationToken(models.Model):
    """One-time email address verification token sent on signup."""

    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="email_verification_tokens"
    )
    token = models.CharField(max_length=128, unique=True, db_index=True)
    verified = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def is_valid(self) -> bool:
        return not self.verified and timezone.now() <= self.expires_at

    def __str__(self):
        return f"EmailVerification for {self.user.email}"


class DeviceEnrollmentToken(models.Model):
    """One-time token exchanged by firmware on first boot for a permanent API key."""

    device = models.ForeignKey(
        Device, on_delete=models.CASCADE, related_name="enrollment_tokens"
    )
    token = models.CharField(max_length=128, unique=True, db_index=True)
    used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def is_valid(self) -> bool:
        return not self.used and timezone.now() <= self.expires_at

    def __str__(self):
        return f"EnrollmentToken device={self.device_id} [{'used' if self.used else 'active'}]"
