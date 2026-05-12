from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import (
    Alert,
    AlertComment,
    UploadedTelemetryFile,
    AnomalyEvent,
    Asset,
    AuditLog,
    Company,
    DataRetentionPolicy,
    Device,
    DeviceCommand,
    DeviceProvisioningLog,
    DeviceType,
    ExportJob,
    InvitationToken,
    MonitoringNote,
    MonitoringSummary,
    NotificationChannel,
    OutgoingWebhook,
    PredictiveInsight,
    Project,
    Report,
    ScheduledReport,
    SmartAlertMetadata,
    TelemetryReading,
    ThresholdRule,
    User,
    WebhookDelivery,
)


class UserSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True)
    company_is_demo = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "role",
            "company",
            "company_name",
            "company_is_demo",
            "is_staff",
            "is_superuser",
            "date_joined",
            "dashboard_layout",
            "notification_preferences",
            "report_preferences",
            "onboarding_dismissed_at",
        )
        read_only_fields = (
            "id",
            "company",
            "date_joined",
            "company_is_demo",
            "is_staff",
            "is_superuser",
        )

    def get_company_is_demo(self, obj: User) -> bool:
        return bool(obj.company_id and getattr(obj.company, "is_demo", False))

    def to_representation(self, instance):
        from apps.tg.models import default_notification_preferences, default_report_preferences
        from apps.tg.services.dashboard_layout import normalize_dashboard_layout

        data = super().to_representation(instance)
        data["dashboard_layout"] = normalize_dashboard_layout(
            getattr(instance, "dashboard_layout", None) or {},
        )
        data["notification_preferences"] = {
            **default_notification_preferences(),
            **(getattr(instance, "notification_preferences", None) or {}),
        }
        data["report_preferences"] = {
            **default_report_preferences(),
            **(getattr(instance, "report_preferences", None) or {}),
        }
        return data


class SignupSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    name = serializers.CharField(max_length=255, required=False, allow_blank=True)
    company_name = serializers.CharField(max_length=255)
    role = serializers.ChoiceField(
        choices=["owner", "engineer", "project_manager", "consultant", "viewer"],
        default="engineer",
    )

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value.lower().strip()

    def create(self, validated_data):
        from django.core.exceptions import ValidationError as DjangoValidationError
        from django.db import transaction

        pwd = validated_data.pop("password")
        name = validated_data.pop("name", "") or ""
        company_name = validated_data.pop("company_name")
        role = validated_data.pop("role", "engineer")
        email = validated_data["email"]
        # Validate password against Django's policy and raise HTTP 400 on failure
        try:
            validate_password(pwd)
        except DjangoValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)}) from e
        with transaction.atomic():
            company = Company.objects.create(name=company_name)
            parts = name.split(" ", 1)
            first = parts[0][:150] if parts else ""
            last = parts[1][:150] if len(parts) > 1 else ""
            user = User(
                email=email,
                company=company,
                role=role,
                first_name=first,
                last_name=last,
            )
            user.set_password(pwd)
            user.save()
        return user


class TgTokenObtainPairSerializer(TokenObtainPairSerializer):
    """JWT login; USERNAME_FIELD is email. Optional `username` body key aliases email (SimpleJWT docs)."""

    username = serializers.CharField(
        label="Username",
        write_only=True,
        required=False,
        help_text="Alias for email; ignored when email is sent.",
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Allow either `email` or `username` in the body; resolved in validate().
        self.fields[self.username_field].required = False

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["company_id"] = user.company_id
        token["is_staff"] = bool(user.is_staff)
        return token

    def validate(self, attrs):
        username_val = attrs.pop("username", None)
        ident = self.username_field
        raw_ident = attrs.get(ident)
        ident_ok = raw_ident is not None and str(raw_ident).strip() != ""
        if not ident_ok and username_val is not None and str(username_val).strip():
            attrs[ident] = str(username_val).lower().strip()
        elif ident_ok:
            attrs[ident] = str(raw_ident).lower().strip()
        if not attrs.get(ident):
            raise serializers.ValidationError(
                {ident: "This field is required.", "username": "Either email or username is required."},
                code="authorization",
            )
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ("id", "name", "is_demo", "created_at")


class ProjectSerializer(serializers.ModelSerializer):
    asset_count = serializers.IntegerField(read_only=True, required=False)
    device_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = Project
        fields = (
            "id",
            "company",
            "name",
            "location",
            "operational_status",
            "status",
            "description",
            "created_at",
            "updated_at",
            "asset_count",
            "device_count",
        )
        read_only_fields = ("company", "created_at", "updated_at")


class AssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Asset
        fields = (
            "id",
            "project",
            "name",
            "asset_type",
            "location_label",
            "latitude",
            "longitude",
            "status",
            "asset_notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at")


class DeviceTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceType
        fields = (
            "id",
            "slug",
            "name",
            "description",
            "ingest_adapter",
            "measurement_schema",
            "units_config",
            "default_thresholds",
            "visualization_config",
            "ai_config",
            "integration_capabilities",
            "is_active",
        )


class DeviceProvisioningLogSerializer(serializers.ModelSerializer):
    performed_by_email = serializers.CharField(
        source="performed_by.email", read_only=True, allow_null=True
    )

    class Meta:
        model = DeviceProvisioningLog
        fields = ("id", "action", "performed_by", "performed_by_email", "details", "created_at")
        read_only_fields = fields


class BulkDeviceImportItemSerializer(serializers.Serializer):
    serial_number = serializers.CharField(max_length=64)
    device_type = serializers.PrimaryKeyRelatedField(queryset=DeviceType.objects.all())
    project = serializers.PrimaryKeyRelatedField(queryset=Project.objects.all())
    asset = serializers.PrimaryKeyRelatedField(
        queryset=Asset.objects.all(), required=False, allow_null=True
    )
    display_name = serializers.CharField(required=False, allow_blank=True, default="")
    model_name = serializers.CharField(required=False, allow_blank=True, default="")


class BulkDeviceImportSerializer(serializers.Serializer):
    devices = BulkDeviceImportItemSerializer(many=True, min_length=1, max_length=500)


class DeviceSerializer(serializers.ModelSerializer):
    """api_key is write-once on create (response only)."""

    api_key = serializers.CharField(write_only=True, required=False, allow_blank=True)
    plain_api_key = serializers.CharField(read_only=True)
    enrollment_token = serializers.CharField(read_only=True)
    device_type_slug = serializers.CharField(source="device_type.slug", read_only=True)
    company_id = serializers.IntegerField(source="project.company_id", read_only=True)
    company_name = serializers.CharField(source="project.company.name", read_only=True)
    project_name = serializers.CharField(source="project.name", read_only=True)
    asset_name = serializers.SerializerMethodField()
    effective_visualization_config = serializers.SerializerMethodField()
    effective_measurement_schema = serializers.SerializerMethodField()
    effective_ai_summary = serializers.SerializerMethodField()
    health = serializers.SerializerMethodField()

    class Meta:
        model = Device
        fields = (
            "id",
            "serial_number",
            "display_name",
            "model_name",
            "vendor",
            "connection_mode",
            "polling_config",
            "device_type",
            "device_type_slug",
            "company_id",
            "company_name",
            "project",
            "project_name",
            "asset",
            "asset_name",
            "onboarding_state",
            "installed_at",
            "first_seen_at",
            "activated_at",
            "retired_at",
            "battery",
            "signal_strength",
            "status",
            "last_seen",
            "metadata",
            "tags",
            "custom_config",
            "effective_visualization_config",
            "effective_measurement_schema",
            "effective_ai_summary",
            "health",
            "api_key",
            "plain_api_key",
            "enrollment_token",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "battery",
            "signal_strength",
            "status",
            "last_seen",
            "retired_at",
            "created_at",
            "updated_at",
            "plain_api_key",
            "enrollment_token",
            "effective_visualization_config",
            "effective_measurement_schema",
            "effective_ai_summary",
            "health",
            "company_id",
            "company_name",
            "project_name",
            "asset_name",
        )

    def get_asset_name(self, obj: Device):
        return obj.asset.name if obj.asset_id else ""

    def get_effective_visualization_config(self, obj: Device):
        from apps.tg.services.device_type_effective import effective_visualization_config

        return effective_visualization_config(obj)

    def get_effective_measurement_schema(self, obj: Device):
        from apps.tg.services.device_type_effective import effective_measurement_schema

        return effective_measurement_schema(obj)

    def get_effective_ai_summary(self, obj: Device):
        from apps.tg.services.device_type_effective import effective_ai_summary

        return effective_ai_summary(obj)

    def get_health(self, obj: Device):
        from apps.tg.services.device_health import compute_device_health

        return compute_device_health(obj)

    def validate(self, attrs):
        project = attrs.get("project")
        asset = attrs.get("asset")
        if self.instance is not None:
            if project is None:
                project = self.instance.project
            if "asset" not in attrs:
                asset = self.instance.asset
        if asset is not None and project is not None and asset.project_id != project.pk:
            raise serializers.ValidationError(
                {"asset": "Asset must belong to the selected project."}
            )
        return attrs

    def create(self, validated_data):
        from django.core.exceptions import ValidationError as DjangoValidationError
        from rest_framework.exceptions import ValidationError

        from apps.tg.services.provisioning import log_provisioning_action

        raw_key = validated_data.pop("api_key", None) or Device.generate_api_key()
        device = Device(**validated_data)
        device.onboarding_state = "credentials_issued"
        device.set_api_key(raw_key)
        try:
            device.full_clean()
        except DjangoValidationError as e:
            raise ValidationError(e.message_dict) from e
        device.save()
        req = self.context.get("request")
        log_provisioning_action(
            device,
            "device_created",
            getattr(req, "user", None) if req else None,
            {"serial_number": device.serial_number},
        )
        device.plain_api_key = raw_key  # type: ignore[attr-defined]
        from apps.tg.services.device_lifecycle import generate_enrollment_token
        device.enrollment_token = generate_enrollment_token(device)  # type: ignore[attr-defined]
        return device

    def update(self, instance, validated_data):
        from django.core.exceptions import ValidationError as DjangoValidationError
        from rest_framework.exceptions import ValidationError

        from apps.tg.services.provisioning import log_provisioning_action

        old_state = instance.onboarding_state
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        try:
            instance.full_clean()
        except DjangoValidationError as e:
            raise ValidationError(e.message_dict) from e
        instance.save()
        new_state = instance.onboarding_state
        if new_state != old_state:
            req = self.context.get("request")
            log_provisioning_action(
                instance,
                "onboarding_state_changed",
                getattr(req, "user", None) if req else None,
                {"from_state": old_state, "to_state": new_state},
            )
        return instance

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if hasattr(instance, "plain_api_key"):
            data["plain_api_key"] = instance.plain_api_key  # type: ignore[attr-defined]
        else:
            data.pop("plain_api_key", None)
        if hasattr(instance, "enrollment_token"):
            data["enrollment_token"] = instance.enrollment_token  # type: ignore[attr-defined]
        else:
            data.pop("enrollment_token", None)
        return data


class TelemetryReadingSerializer(serializers.ModelSerializer):
    class Meta:
        model = TelemetryReading
        fields = (
            "id",
            "device",
            "timestamp",
            "measurements",
            "battery",
            "signal_strength",
            "ingest_source",
            "created_at",
        )
        read_only_fields = ("ingest_source", "created_at")


class ThresholdRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = ThresholdRule
        fields = "__all__"
        read_only_fields = ("company", "created_at")


class SmartAlertMetadataSerializer(serializers.ModelSerializer):
    class Meta:
        model = SmartAlertMetadata
        fields = ("source_type", "reasoning", "dedupe_key", "escalation_level")


class AlertSerializer(serializers.ModelSerializer):
    smart_metadata = serializers.SerializerMethodField()
    severity_tier = serializers.SerializerMethodField()
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = Alert
        fields = (
            "id",
            "company",
            "project",
            "asset",
            "device",
            "severity",
            "severity_tier",
            "title",
            "message",
            "measurement_key",
            "actual_value",
            "threshold_value",
            "status",
            "acknowledged_by",
            "acknowledged_at",
            "resolved_at",
            "resolved_by",
            "assigned_to",
            "created_at",
            "smart_metadata",
            "comment_count",
        )
        read_only_fields = (
            "company",
            "created_at",
            "smart_metadata",
            "severity_tier",
            "comment_count",
            "resolved_at",
            "resolved_by",
        )

    def get_severity_tier(self, obj: Alert) -> str:
        """Display tier: low | medium | high | critical (maps legacy severities)."""
        raw = (obj.severity or "").lower()
        esc = 0
        try:
            esc = int(obj.smart_metadata.escalation_level)
        except Exception:
            esc = 0
        if raw == "info":
            return "low"
        if raw == "warning":
            return "medium"
        if raw == "critical":
            return "critical" if esc >= 1 else "high"
        return "medium"

    def get_smart_metadata(self, obj: Alert):
        try:
            m = obj.smart_metadata
        except SmartAlertMetadata.DoesNotExist:
            return None
        return SmartAlertMetadataSerializer(m).data

    def get_comment_count(self, obj: Alert) -> int:
        return getattr(obj, "_comment_count", 0)


class AlertCommentSerializer(serializers.ModelSerializer):
    author_email = serializers.CharField(source="author.email", read_only=True, allow_null=True)

    class Meta:
        model = AlertComment
        fields = ("id", "alert", "author", "author_email", "body", "created_at", "updated_at")
        read_only_fields = ("author", "author_email", "created_at", "updated_at")


class NotificationChannelSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationChannel
        fields = (
            "id",
            "company",
            "name",
            "channel_type",
            "webhook_url",
            "filters",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("company", "created_at", "updated_at")


class DeviceCommandSerializer(serializers.ModelSerializer):
    issued_by_email = serializers.CharField(
        source="issued_by.email", read_only=True, allow_null=True
    )
    device_serial = serializers.CharField(source="device.serial_number", read_only=True)

    class Meta:
        model = DeviceCommand
        fields = (
            "id",
            "device",
            "device_serial",
            "issued_by",
            "issued_by_email",
            "method",
            "params",
            "status",
            "result",
            "error_message",
            "sent_at",
            "completed_at",
            "expires_at",
            "created_at",
        )
        read_only_fields = (
            "issued_by",
            "issued_by_email",
            "device_serial",
            "status",
            "result",
            "error_message",
            "sent_at",
            "completed_at",
            "created_at",
        )


class DataRetentionPolicySerializer(serializers.ModelSerializer):
    device_type_name = serializers.CharField(
        source="device_type.name", read_only=True, allow_null=True
    )

    class Meta:
        model = DataRetentionPolicy
        fields = (
            "id",
            "company",
            "device_type",
            "device_type_name",
            "retention_days",
            "is_active",
            "created_by",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("company", "created_by", "created_at", "updated_at")


class ScheduledReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScheduledReport
        fields = (
            "id",
            "company",
            "created_by",
            "project",
            "report_type",
            "frequency",
            "filters",
            "recipient_emails",
            "is_active",
            "last_run_at",
            "next_run_at",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("company", "created_by", "last_run_at", "created_at", "updated_at")


class AnomalyEventSerializer(serializers.ModelSerializer):
    device_serial = serializers.CharField(source="device.serial_number", read_only=True)
    device_type_slug = serializers.CharField(source="device.device_type.slug", read_only=True)

    class Meta:
        model = AnomalyEvent
        fields = (
            "id",
            "project",
            "asset",
            "device",
            "device_serial",
            "device_type_slug",
            "measurement_key",
            "anomaly_type",
            "severity",
            "confidence_score",
            "actual_value",
            "baseline_value",
            "deviation_score",
            "summary",
            "detected_at",
            "status",
            "created_at",
        )
        read_only_fields = fields


class PredictiveInsightSerializer(serializers.ModelSerializer):
    device_serial = serializers.CharField(source="device.serial_number", read_only=True)

    class Meta:
        model = PredictiveInsight
        fields = (
            "id",
            "project",
            "asset",
            "device",
            "device_serial",
            "measurement_key",
            "forecast_horizon",
            "current_value",
            "projected_value",
            "projected_threshold",
            "risk_level",
            "confidence_score",
            "explanation",
            "generated_at",
        )
        read_only_fields = fields


class MonitoringSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = MonitoringSummary
        fields = (
            "id",
            "project",
            "asset",
            "device",
            "period_start",
            "period_end",
            "summary_type",
            "generated_text",
            "created_by_system",
            "created_at",
        )
        read_only_fields = fields


class SummaryGenerateSerializer(serializers.Serializer):
    project = serializers.PrimaryKeyRelatedField(queryset=Project.objects.all())
    period_start = serializers.DateTimeField()
    period_end = serializers.DateTimeField()
    asset = serializers.PrimaryKeyRelatedField(
        queryset=Asset.objects.all(), required=False, allow_null=True
    )
    device = serializers.PrimaryKeyRelatedField(
        queryset=Device.objects.all(), required=False, allow_null=True
    )
    summary_type = serializers.CharField(default="date_range")


class AssistantQuerySerializer(serializers.Serializer):
    question = serializers.CharField(max_length=2000)
    project = serializers.PrimaryKeyRelatedField(
        queryset=Project.objects.all(), required=False, allow_null=True
    )


class MonitoringNoteSerializer(serializers.ModelSerializer):
    author_email = serializers.EmailField(source="author.email", read_only=True)

    class Meta:
        model = MonitoringNote
        fields = (
            "id",
            "project",
            "asset",
            "report",
            "author",
            "author_email",
            "body",
            "created_at",
        )
        read_only_fields = ("author", "created_at")


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = (
            "id",
            "project",
            "report_type",
            "generated_by",
            "parameters",
            "file",
            "status",
            "error_message",
            "created_at",
        )
        read_only_fields = ("generated_by", "file", "status", "error_message", "created_at")


class ExportJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExportJob
        fields = (
            "id",
            "export_type",
            "filters",
            "status",
            "output_file",
            "error_message",
            "created_at",
        )
        read_only_fields = ("status", "output_file", "error_message", "created_at")


class AuditLogSerializer(serializers.ModelSerializer):
    user_email = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = (
            "id",
            "user",
            "user_email",
            "action",
            "entity_type",
            "entity_id",
            "metadata",
            "created_at",
        )
        read_only_fields = fields

    def get_user_email(self, obj: AuditLog):
        if obj.user_id and obj.user:
            return obj.user.email
        return None


class IngestSerializer(serializers.Serializer):
    device_serial = serializers.CharField(max_length=64)
    timestamp = serializers.DateTimeField()
    measurements = serializers.DictField(
        child=serializers.FloatField(), required=False, default=dict
    )
    battery = serializers.IntegerField(required=False, allow_null=True)
    signal_strength = serializers.IntegerField(required=False, allow_null=True)
    status = serializers.CharField(max_length=32, required=False, default="online")


class ReportGenerateSerializer(serializers.Serializer):
    project = serializers.PrimaryKeyRelatedField(queryset=Project.objects.all())
    report_type = serializers.CharField(default="monitoring_summary")
    parameters = serializers.JSONField(
        required=False,
        default=dict,
        help_text=(
            "PDF export: optional keys pdf_title_override, pdf_title_prefix, "
            "pdf_strip_platform_brand (bool), pdf_subtitle, pdf_footer (multiline string), "
            "pdf_footer_lines (list of strings), pdf_footer_include_company (bool). "
            "Unicode text is supported via bundled DejaVu fonts."
        ),
    )
    note_body = serializers.CharField(required=False, allow_blank=True)


class ExportRequestSerializer(serializers.Serializer):
    export_type = serializers.ChoiceField(choices=["csv", "xlsx"])
    project = serializers.PrimaryKeyRelatedField(queryset=Project.objects.all(), required=False)
    asset = serializers.PrimaryKeyRelatedField(queryset=Asset.objects.all(), required=False)
    device = serializers.PrimaryKeyRelatedField(queryset=Device.objects.all(), required=False)
    device_type = serializers.PrimaryKeyRelatedField(
        queryset=DeviceType.objects.all(), required=False
    )
    date_from = serializers.DateTimeField(required=False)
    date_to = serializers.DateTimeField(required=False)


class InvitationTokenSerializer(serializers.ModelSerializer):
    invited_by_email = serializers.CharField(source="invited_by.email", read_only=True)
    company_name = serializers.CharField(source="company.name", read_only=True)
    is_pending = serializers.BooleanField(read_only=True)

    class Meta:
        model = InvitationToken
        fields = (
            "id",
            "email",
            "role",
            "token",
            "accepted_at",
            "expires_at",
            "created_at",
            "invited_by_email",
            "company_name",
            "is_pending",
        )
        read_only_fields = (
            "id",
            "token",
            "accepted_at",
            "expires_at",
            "created_at",
            "invited_by_email",
            "company_name",
            "is_pending",
        )


class OutgoingWebhookSerializer(serializers.ModelSerializer):
    class Meta:
        model = OutgoingWebhook
        fields = (
            "id",
            "name",
            "url",
            "secret",
            "event_types",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")
        extra_kwargs = {
            "secret": {"write_only": True},
        }


class WebhookDeliverySerializer(serializers.ModelSerializer):
    class Meta:
        model = WebhookDelivery
        fields = (
            "id",
            "webhook",
            "event_type",
            "status_code",
            "success",
            "attempt",
            "created_at",
        )
        read_only_fields = fields


class UploadedTelemetryFileSerializer(serializers.ModelSerializer):
    uploaded_by_email = serializers.SerializerMethodField()
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = UploadedTelemetryFile
        fields = (
            "id",
            "original_filename",
            "file_url",
            "device",
            "asset",
            "project",
            "row_count",
            "column_names",
            "parse_status",
            "parse_notes",
            "analysis_status",
            "analysis",
            "analysis_model",
            "uploaded_by_email",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "original_filename",
            "file_url",
            "row_count",
            "column_names",
            "parse_status",
            "parse_notes",
            "analysis_status",
            "analysis",
            "analysis_model",
            "uploaded_by_email",
            "created_at",
            "updated_at",
        )

    def get_uploaded_by_email(self, obj):
        if obj.uploaded_by:
            return obj.uploaded_by.email
        return None

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.file.url)
            return obj.file.url
        return None
