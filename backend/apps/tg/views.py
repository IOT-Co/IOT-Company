import copy
import logging

from django.conf import settings
from django.core.cache import cache
from django.shortcuts import get_object_or_404
from django.db.models import Count, Q
from django.http import HttpResponse, HttpResponseBadRequest
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import (
    Alert,
    AlertComment,
    AnomalyEvent,
    Asset,
    AuditLog,
    Company,
    DataRetentionPolicy,
    Device,
    DeviceCommand,
    DeviceType,
    ExportJob,
    MonitoringNote,
    MonitoringSummary,
    NotificationChannel,
    PredictiveInsight,
    Project,
    Report,
    ScheduledReport,
    TelemetryReading,
    ThresholdRule,
    UploadedTelemetryFile,
    User,
)
from .permissions import IsCompanyViewerReadOnly, IsOwnerOrAdmin, IsStaffOrSuperuser
from .serializers import (
    AlertCommentSerializer,
    AlertSerializer,
    AnomalyEventSerializer,
    AssetSerializer,
    AuditLogSerializer,
    BulkDeviceImportSerializer,
    CompanySerializer,
    DataRetentionPolicySerializer,
    DeviceCommandSerializer,
    DeviceProvisioningLogSerializer,
    DeviceSerializer,
    DeviceTypeSerializer,
    ExportJobSerializer,
    ExportRequestSerializer,
    IngestSerializer,
    MonitoringNoteSerializer,
    MonitoringSummarySerializer,
    NotificationChannelSerializer,
    PredictiveInsightSerializer,
    ProjectSerializer,
    ReportGenerateSerializer,
    ReportSerializer,
    ScheduledReportSerializer,
    SignupSerializer,
    SummaryGenerateSerializer,
    TelemetryReadingSerializer,
    ThresholdRuleSerializer,
    TgTokenObtainPairSerializer,
    UploadedTelemetryFileSerializer,
    UserSerializer,
)
from .services.billing import apply_stripe_event, build_billing_plan_response
from .services.csv_upload_analysis import parse_csv_file
from .services.ingest.errors import IngestAdapterError, UnknownAdapterError
from .services.ingest.pipeline import normalize_ingest_payload_with_meta
from .services.telemetry_ingest_pipeline import process_device_telemetry
from .tasks import generate_report_task, process_export_job

logger = logging.getLogger(__name__)
iot_ingest_logger = logging.getLogger("apps.tg.iot_ingest")


def _iot_ingest_rate_exceeded(request, rate_bucket_id: str) -> bool:
    """True if this IP+bucket should receive HTTP 429."""
    from apps.tg.services.platform_integration_settings import (
        effective_iot_ingest_rate_limit_per_minute,
    )

    limit = effective_iot_ingest_rate_limit_per_minute()
    if limit <= 0:
        return False
    ip = (request.META.get("HTTP_X_FORWARDED_FOR") or "").split(",")[0].strip()
    if not ip:
        ip = request.META.get("REMOTE_ADDR", "") or "unknown"
    window = int(timezone.now().timestamp()) // 60
    key = f"iotrl:v1:{window}:{ip}:{rate_bucket_id}"
    try:
        n = cache.incr(key)
    except ValueError:
        cache.add(key, 1, timeout=120)
        n = 1
    return n > limit


def _auth_rate_exceeded(request) -> bool:
    """True if this IP has exceeded the auth endpoint rate limit."""
    limit = int(getattr(settings, "AUTH_RATE_LIMIT_PER_MINUTE", 20))
    if limit <= 0:
        return False
    ip = (request.META.get("HTTP_X_FORWARDED_FOR") or "").split(",")[0].strip()
    if not ip:
        ip = request.META.get("REMOTE_ADDR", "") or "unknown"
    window = int(timezone.now().timestamp()) // 60
    key = f"authrl:v1:{window}:{ip}"
    try:
        n = cache.incr(key)
    except ValueError:
        cache.add(key, 1, timeout=120)
        n = 1
    return n > limit


class SignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if _auth_rate_exceeded(request):
            return Response(
                {"detail": "Too many requests. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )
        ser = SignupSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = ser.save()

        # Send email verification asynchronously (fire-and-forget; don't block signup)
        try:
            from apps.tg.services.email_verification_service import send_verification_email
            send_verification_email(user)
        except Exception:
            logger.warning("SignupView: failed to send verification email for user_id=%s", user.pk)

        from apps.tg.serializers import TgTokenObtainPairSerializer

        refresh = TgTokenObtainPairSerializer.get_token(user)
        return Response(
            {
                "refresh": str(refresh),
                "access": str(refresh.access_token),
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(TokenObtainPairView):
    serializer_class = TgTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        if _auth_rate_exceeded(request):
            return Response(
                {"detail": "Too many requests. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )
        return super().post(request, *args, **kwargs)


ALLOWED_NOTIFICATION_KEYS = frozenset(
    {
        "email_alerts",
        "sms_alerts",
        "critical_only_email",
        "daily_summary_email",
        "weekly_report_email",
    }
)
ALLOWED_REPORT_PREF_KEYS = frozenset({"default_project_id", "scheduled_report_email"})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        from apps.tg.services.dashboard_layout import normalize_dashboard_layout

        user = request.user
        update_fields: list[str] = []
        body = request.data
        if not isinstance(body, dict):
            return Response({"detail": "Invalid JSON object."}, status=status.HTTP_400_BAD_REQUEST)

        if "dashboard_layout" in body:
            user.dashboard_layout = normalize_dashboard_layout(body.get("dashboard_layout"))
            update_fields.append("dashboard_layout")

        if "notification_preferences" in body and isinstance(body["notification_preferences"], dict):
            cur = dict(user.notification_preferences or {})
            for k, v in body["notification_preferences"].items():
                if k in ALLOWED_NOTIFICATION_KEYS and isinstance(v, bool):
                    cur[k] = v
            user.notification_preferences = cur
            update_fields.append("notification_preferences")

        if "report_preferences" in body and isinstance(body["report_preferences"], dict):
            rp = dict(user.report_preferences or {})
            for k, v in body["report_preferences"].items():
                if k not in ALLOWED_REPORT_PREF_KEYS:
                    continue
                if k == "default_project_id":
                    rp[k] = int(v) if v is not None and v != "" else None
                else:
                    rp[k] = str(v)[:320] if v is not None else ""
            user.report_preferences = rp
            update_fields.append("report_preferences")

        if body.get("onboarding_dismissed") is True:
            user.onboarding_dismissed_at = timezone.now()
            update_fields.append("onboarding_dismissed_at")

        if not update_fields:
            return Response(
                {
                    "detail": "Provide dashboard_layout, notification_preferences, report_preferences, and/or onboarding_dismissed.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.save(update_fields=update_fields)
        return Response(UserSerializer(user).data)


class CompanyUsersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cid = request.user.company_id
        if not cid:
            return Response([])
        rows = (
            User.objects.filter(company_id=cid)
            .order_by("email")
            .values("id", "email", "first_name", "last_name", "role")[:200]
        )
        return Response(list(rows))


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsCompanyViewerReadOnly]

    def get_queryset(self):
        if self.request.user.is_superuser:
            qs = AuditLog.objects.select_related("user").order_by("-created_at")
        else:
            cid = self.request.user.company_id
            if not cid:
                qs = AuditLog.objects.none()
            else:
                qs = (
                    AuditLog.objects.filter(user__company_id=cid)
                    .select_related("user")
                    .order_by("-created_at")
                )

        project_param = self.request.query_params.get("project")
        if project_param and str(project_param).isdigit():
            pid = int(project_param)
            qs = qs.filter(
                Q(metadata__project_id=pid) | Q(metadata__project=pid) | Q(entity_type__iexact="project", entity_id=str(pid))
            )
        return qs


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    from django.contrib.auth.password_validation import validate_password
    from django.core.exceptions import ValidationError as DjangoValidationError

    old = request.data.get("old_password")
    new = request.data.get("new_password")
    if not isinstance(old, str) or not isinstance(new, str):
        return Response(
            {"error": "old_password and new_password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if len(new) < 8:
        return Response(
            {"new_password": ["Password must be at least 8 characters."]},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if not request.user.check_password(old):
        return Response(
            {"old_password": ["Current password is incorrect."]},
            status=status.HTTP_400_BAD_REQUEST,
        )
    try:
        validate_password(new, user=request.user)
    except DjangoValidationError as e:
        return Response(
            {"new_password": list(e.messages)},
            status=status.HTTP_400_BAD_REQUEST,
        )
    request.user.set_password(new)
    request.user.save(update_fields=["password"])
    return Response({"ok": True})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def onboarding_status_view(request):
    """Derived checklist for dashboard onboarding."""
    user = request.user
    cid = user.company_id
    empty_steps = [
        {"id": "project", "label": "Create your first project", "done": False},
        {"id": "asset", "label": "Add a monitored asset", "done": False},
        {"id": "device", "label": "Register a device", "done": False},
        {"id": "first_data", "label": "See first telemetry", "done": False},
        {"id": "threshold", "label": "Configure an alert threshold", "done": False},
        {"id": "report", "label": "Generate a report or monitoring summary", "done": False},
    ]
    if not cid:
        return Response(
            {
                "steps": empty_steps,
                "percent_complete": 0,
                "all_done": False,
                "dismissed": user.onboarding_dismissed_at is not None,
            }
        )

    has_project = Project.objects.filter(company_id=cid).exists()
    has_asset = Asset.objects.filter(project__company_id=cid).exists()
    has_device = Device.objects.filter(project__company_id=cid).exists()
    has_reading = TelemetryReading.objects.filter(device__project__company_id=cid).exists()
    has_threshold = ThresholdRule.objects.filter(company_id=cid).exists()
    has_report = Report.objects.filter(project__company_id=cid).exists()
    has_summary = MonitoringSummary.objects.filter(project__company_id=cid).exists()

    steps = [
        {"id": "project", "label": "Create your first project", "done": has_project},
        {"id": "asset", "label": "Add a monitored asset", "done": has_asset},
        {"id": "device", "label": "Register a device", "done": has_device},
        {"id": "first_data", "label": "See first telemetry", "done": has_reading},
        {"id": "threshold", "label": "Configure an alert threshold", "done": has_threshold},
        {
            "id": "report",
            "label": "Generate a report or monitoring summary",
            "done": has_report or has_summary,
        },
    ]
    done_n = sum(1 for s in steps if s["done"])
    pct = int(round(100 * done_n / len(steps))) if steps else 0
    return Response(
        {
            "steps": steps,
            "percent_complete": pct,
            "all_done": done_n == len(steps),
            "dismissed": user.onboarding_dismissed_at is not None,
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def onboarding_seed_sample_view(request):
    if request.user.role == "viewer":
        from rest_framework.exceptions import PermissionDenied

        raise PermissionDenied()
    from apps.tg.services.onboarding_seed import seed_sample_for_company

    try:
        out = seed_sample_for_company(request.user)
    except ValueError as e:
        return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    return Response(out, status=status.HTTP_201_CREATED if out.get("created") else status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_insights_view(request):
    """Aggregated AI / ops snapshot for dashboard (reduces N+1 from browser)."""
    from django.conf import settings as dj_settings

    user = request.user
    cid = user.company_id
    project_id = request.query_params.get("project_id")
    if not cid:
        return Response(
            {
                "open_anomalies": 0,
                "predictions_at_risk": 0,
                "latest_summary_text": None,
                "devices_needing_attention": 0,
            }
        )

    aq = AnomalyEvent.objects.filter(project__company_id=cid, status="open")
    pq = PredictiveInsight.objects.filter(project__company_id=cid, risk_level="at_risk")
    sq = MonitoringSummary.objects.filter(project__company_id=cid).order_by("-created_at")
    dq = Device.objects.filter(project__company_id=cid)

    if project_id:
        try:
            pid = int(project_id)
        except (TypeError, ValueError):
            pid = None
        if pid is not None:
            aq = aq.filter(project_id=pid)
            pq = pq.filter(project_id=pid)
            sq = sq.filter(project_id=pid)
            dq = dq.filter(project_id=pid)

    latest = sq.first()
    from apps.tg.services.device_health import compute_device_health

    attention = 0
    limit = int(getattr(dj_settings, "DASHBOARD_INSIGHTS_DEVICE_CAP", 300))
    for d in dq[:limit]:
        if compute_device_health(d)["state"] != "healthy":
            attention += 1

    return Response(
        {
            "open_anomalies": aq.count(),
            "predictions_at_risk": pq.count(),
            "latest_summary_text": latest.generated_text if latest else None,
            "latest_summary_id": latest.id if latest else None,
            "devices_needing_attention": attention,
        }
    )


class CompanyScopedViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsCompanyViewerReadOnly]

    def get_company(self):
        u = self.request.user
        if u.is_superuser or getattr(u, "is_staff", False):
            return None
        return u.company_id

    def enforce_company(self, obj):
        cid = self.get_company()
        if cid is None:
            return
        if hasattr(obj, "company_id") and obj.company_id != cid:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        if hasattr(obj, "project") and obj.project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()


class CompanyViewSet(viewsets.ReadOnlyModelViewSet):
    """List companies for internal provisioning (staff/superuser only)."""

    serializer_class = CompanySerializer
    permission_classes = [IsAuthenticated, IsStaffOrSuperuser]
    queryset = Company.objects.all().order_by("name")


class ProjectViewSet(CompanyScopedViewSet):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        qs = Project.objects.annotate(
            asset_count=Count("assets", distinct=True),
            device_count=Count("devices", distinct=True),
        )
        cid = self.get_company()
        if cid:
            qs = qs.filter(company_id=cid)
        op_status = self.request.query_params.get("operational_status")
        if op_status:
            qs = qs.filter(operational_status=op_status)
        return qs.order_by("name")

    def perform_create(self, serializer):
        from apps.tg.services.audit_log import write_audit_log
        from rest_framework.exceptions import ValidationError

        user = self.request.user
        if user.is_superuser or user.is_staff:
            cid = self.request.data.get("company")
            if not cid:
                raise ValidationError({"company": "Required for superuser."})
            instance = serializer.save(company_id=cid)
        else:
            if not user.company_id:
                raise ValidationError({"detail": "User has no company."})
            instance = serializer.save(company=user.company)
        write_audit_log(
            user=user,
            action="project.created",
            entity_type="project",
            entity_id=str(instance.pk),
            metadata={"project_id": instance.pk, "name": instance.name},
        )

    def perform_update(self, serializer):
        from apps.tg.services.audit_log import write_audit_log

        instance = serializer.save()
        write_audit_log(
            user=self.request.user,
            action="project.updated",
            entity_type="project",
            entity_id=str(instance.pk),
            metadata={"project_id": instance.pk},
        )

    def perform_destroy(self, instance):
        from apps.tg.services.audit_log import write_audit_log

        pid = instance.pk
        write_audit_log(
            user=self.request.user,
            action="project.deleted",
            entity_type="project",
            entity_id=str(pid),
            metadata={"project_id": pid, "name": instance.name},
        )
        instance.delete()


class AssetViewSet(CompanyScopedViewSet):
    serializer_class = AssetSerializer

    def get_queryset(self):
        qs = Asset.objects.select_related("project")
        cid = self.get_company()
        if cid:
            qs = qs.filter(project__company_id=cid)
        project = self.request.query_params.get("project")
        if project:
            qs = qs.filter(project_id=project)
        return qs.order_by("name")

    def perform_create(self, serializer):
        from apps.tg.services.audit_log import write_audit_log

        project = serializer.validated_data["project"]
        self._check_project_company(project)
        inst = serializer.save()
        write_audit_log(
            user=self.request.user,
            action="asset.created",
            entity_type="asset",
            entity_id=str(inst.pk),
            metadata={"project_id": inst.project_id, "name": inst.name},
        )

    def perform_update(self, serializer):
        from apps.tg.services.audit_log import write_audit_log

        inst = serializer.save()
        write_audit_log(
            user=self.request.user,
            action="asset.updated",
            entity_type="asset",
            entity_id=str(inst.pk),
            metadata={"project_id": inst.project_id},
        )

    def perform_destroy(self, instance):
        from apps.tg.services.audit_log import write_audit_log

        pid, aid = instance.project_id, instance.pk
        write_audit_log(
            user=self.request.user,
            action="asset.deleted",
            entity_type="asset",
            entity_id=str(aid),
            metadata={"project_id": pid, "name": instance.name},
        )
        instance.delete()

    def _check_project_company(self, project):
        cid = self.get_company()
        if cid and project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()


class DeviceTypeViewSet(viewsets.ModelViewSet):
    """Tenants: read-only. Staff: create/update/delete device type definitions."""

    serializer_class = DeviceTypeSerializer
    queryset = DeviceType.objects.all().order_by("name")

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAdminUser()]


class DeviceViewSet(CompanyScopedViewSet):
    serializer_class = DeviceSerializer

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["request"] = self.request
        return ctx

    def get_queryset(self):
        from datetime import timedelta

        from django.conf import settings as dj_settings

        qs = Device.objects.select_related(
            "project", "project__company", "asset", "device_type"
        )
        cid = self.get_company()
        if cid:
            qs = qs.filter(project__company_id=cid)
        for param, field in (
            ("project", "project_id"),
            ("asset", "asset_id"),
            ("device_type", "device_type_id"),
        ):
            pv = self.request.query_params.get(param)
            if pv:
                qs = qs.filter(**{field: pv})
        ob = self.request.query_params.get("onboarding_state")
        if ob:
            qs = qs.filter(onboarding_state=ob)
        p = self.request.query_params
        now = timezone.now()
        off_m = int(getattr(dj_settings, "DEVICE_HEALTH_OFFLINE_AFTER_MINUTES", 90))
        offline_before = now - timedelta(minutes=off_m)
        if p.get("offline") == "1":
            qs = qs.filter(Q(last_seen__lt=offline_before) | Q(last_seen__isnull=True))
        if p.get("online_only") == "1":
            qs = qs.filter(last_seen__gte=offline_before)
        if p.get("low_battery") == "1":
            bat = int(getattr(dj_settings, "DEVICE_HEALTH_BATTERY_WARNING", 20))
            qs = qs.filter(battery__lte=bat)
        if p.get("poor_signal") == "1":
            sig = int(getattr(dj_settings, "DEVICE_HEALTH_SIGNAL_WARNING", -85))
            qs = qs.filter(signal_strength__lt=sig)
        co = p.get("company")
        if co:
            try:
                qs = qs.filter(project__company_id=int(co))
            except (TypeError, ValueError):
                pass
        return qs.order_by("serial_number")

    def perform_create(self, serializer):
        project = serializer.validated_data["project"]
        cid = self.get_company()
        if cid and project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        serializer.save()

    def perform_update(self, serializer):
        from apps.tg.services.provisioning import log_provisioning_action

        old = serializer.instance
        old_p, old_a = old.project_id, old.asset_id
        inst = serializer.save()
        user = self.request.user
        if old_p != inst.project_id:
            log_provisioning_action(
                inst,
                "project_reassigned",
                user,
                {"from_project_id": old_p, "to_project_id": inst.project_id},
            )
        if old_a != inst.asset_id:
            log_provisioning_action(
                inst,
                "asset_reassigned",
                user,
                {"from_asset_id": old_a, "to_asset_id": inst.asset_id},
            )

    def _deny_viewer_write(self):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()

    @action(detail=True, methods=["get"], url_path="latest")
    def latest(self, request, pk=None):
        """Latest telemetry row for polling when WebSocket is unavailable."""
        device = self.get_object()
        row = (
            TelemetryReading.objects.filter(device=device)
            .order_by("-timestamp", "-id")
            .first()
        )
        if not row:
            return Response(
                {"detail": "No readings for this device yet.", "code": "no_readings", "has_readings": False},
                status=status.HTTP_200_OK,
            )
        return Response(
            {
                "id": row.id,
                "device_id": device.id,
                "timestamp": row.timestamp.isoformat(),
                "measurements": row.measurements,
                "battery": row.battery,
                "signal_strength": row.signal_strength,
            }
        )

    @action(detail=True, methods=["post"], url_path="rotate-key")
    def rotate_key(self, request, pk=None):
        from apps.tg.services.device_lifecycle import rotate_device_credentials

        device = self.get_object()
        self._deny_viewer_write()
        raw = rotate_device_credentials(device, request.user)
        return Response({"api_key": raw})

    @action(detail=True, methods=["post"], url_path="generate-key")
    def generate_key(self, request, pk=None):
        from apps.tg.services.device_lifecycle import issue_device_credentials

        device = self.get_object()
        self._deny_viewer_write()
        raw = issue_device_credentials(device, request.user)
        return Response({"api_key": raw})

    @action(detail=True, methods=["post"], url_path="acknowledge-credentials")
    def acknowledge_credentials(self, request, pk=None):
        from django.core.exceptions import ValidationError as DjangoValidationError
        from rest_framework.exceptions import ValidationError

        from apps.tg.services.device_lifecycle import acknowledge_device_credentials

        device = self.get_object()
        self._deny_viewer_write()
        try:
            acknowledge_device_credentials(device, request.user)
        except DjangoValidationError as e:
            raise ValidationError({"onboarding_state": list(e.messages)}) from e
        return Response(DeviceSerializer(device, context={"request": request}).data)

    @action(detail=True, methods=["get"], url_path="connection-instructions")
    def connection_instructions(self, request, pk=None):
        from apps.tg.services.provisioning import build_connection_instructions

        device = self.get_object()
        return Response(build_connection_instructions(request, device))

    @action(detail=True, methods=["get"], url_path="provisioning-history")
    def provisioning_history(self, request, pk=None):
        device = self.get_object()
        logs = device.provisioning_logs.select_related("performed_by").order_by("-created_at")[:200]
        return Response(DeviceProvisioningLogSerializer(logs, many=True).data)

    @action(detail=True, methods=["post"], url_path="retire")
    def retire(self, request, pk=None):
        from apps.tg.services.device_lifecycle import retire_device

        device = self.get_object()
        self._deny_viewer_write()
        retire_device(device, request.user)
        return Response(DeviceSerializer(device, context={"request": request}).data)

    @action(
        detail=True,
        methods=["post"],
        url_path="send-test-telemetry",
        permission_classes=[IsAuthenticated, IsStaffOrSuperuser],
    )
    def send_test_telemetry(self, request, pk=None):
        from apps.tg.services.provisioning import sample_measurements_for_device

        from apps.tg.services.platform_integration_settings import (
            effective_allow_device_test_telemetry,
        )

        if not effective_allow_device_test_telemetry():
            return Response(
                {
                    "detail": (
                        "Test telemetry is disabled. Enable DEBUG, set ALLOW_DEVICE_TEST_TELEMETRY=1, "
                        "or enable Allow device test telemetry in Django admin (Platform integration)."
                    ),
                    "code": "test_telemetry_disabled",
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        device = self.get_object()
        measurements = sample_measurements_for_device(device)
        data = {
            "device_serial": device.serial_number,
            "timestamp": timezone.now(),
            "measurements": measurements,
            "battery": 88,
            "signal_strength": -70,
            "status": "online",
        }
        ser = IngestSerializer(data=data)
        ser.is_valid(raise_exception=True)
        return process_device_telemetry(
            request, device, ser.validated_data, data, ingest_source="test_tool"
        )

    @action(
        detail=False,
        methods=["post"],
        url_path="bulk-import",
        permission_classes=[IsAuthenticated, IsStaffOrSuperuser],
    )
    def bulk_import(self, request):
        from apps.tg.services.provisioning import log_provisioning_action
        from rest_framework.exceptions import ValidationError

        ser = BulkDeviceImportSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        created = []
        for row in ser.validated_data["devices"]:
            asset = row.get("asset")
            proj = row["project"]
            if asset is not None and asset.project_id != proj.id:
                raise ValidationError(
                    {"devices": f"Asset {asset.id} does not belong to project {proj.id}."}
                )
            if Device.objects.filter(serial_number__iexact=row["serial_number"].strip()).exists():
                raise ValidationError(
                    {"devices": f"Duplicate serial: {row['serial_number']}."}
                )
            raw = Device.generate_api_key()
            d = Device(
                serial_number=row["serial_number"].strip(),
                display_name=(row.get("display_name") or "")[:255],
                model_name=(row.get("model_name") or "")[:128],
                device_type=row["device_type"],
                project=proj,
                asset=asset,
                onboarding_state="credentials_issued",
            )
            d.set_api_key(raw)
            d.save()
            log_provisioning_action(
                d,
                "device_created",
                request.user,
                {"bulk_import": True},
            )
            created.append(
                {
                    "id": d.id,
                    "serial_number": d.serial_number,
                    "plain_api_key": raw,
                }
            )
        return Response({"created": created, "count": len(created)})

    @action(
        detail=True,
        methods=["get"],
        url_path="generate-qr",
        permission_classes=[IsAuthenticated],
    )
    def generate_qr(self, request, pk=None):
        import base64
        import io
        import json as _json

        device = self.get_object()
        deep_link = request.build_absolute_uri(f"/dashboard/devices/{device.id}/connect")
        payload_str = _json.dumps(
            {"device_id": device.id, "serial": device.serial_number, "link": deep_link}
        )
        try:
            import qrcode
            qr = qrcode.QRCode(box_size=6, border=2)
            qr.add_data(payload_str)
            qr.make(fit=True)
            img = qr.make_image(fill_color="black", back_color="white")
            buf = io.BytesIO()
            img.save(buf, format="PNG")
            b64 = base64.b64encode(buf.getvalue()).decode()
        except ImportError:
            b64 = None

        return Response(
            {
                "device_id": device.id,
                "serial_number": device.serial_number,
                "deep_link": deep_link,
                "qr_png_base64": b64,
            }
        )

    @action(detail=False, methods=["get"], url_path="attention-summary")
    def attention_summary(self, request):
        from django.conf import settings as dj_settings

        from apps.tg.services.device_health import compute_device_health

        qs = self.get_queryset()
        cap = int(getattr(dj_settings, "DASHBOARD_INSIGHTS_DEVICE_CAP", 300))
        summary = {"healthy": 0, "warning": 0, "critical": 0, "offline": 0}
        for d in qs[:cap]:
            try:
                st = compute_device_health(d)["state"]
            except Exception:
                logger.exception("attention_summary: compute_device_health failed device_id=%s", d.pk)
                continue
            if st in summary:
                summary[st] += 1
        summary["needs_attention"] = (
            summary["warning"] + summary["critical"] + summary["offline"]
        )
        return Response(summary)

    @action(detail=True, methods=["get"], url_path="readings")
    def readings(self, request, pk=None):
        device = self.get_object()
        qs = TelemetryReading.objects.filter(device=device).order_by("-timestamp")
        df = request.query_params.get("date_from")
        dt_to = request.query_params.get("date_to")
        if df:
            qs = qs.filter(timestamp__gte=df)
        if dt_to:
            qs = qs.filter(timestamp__lte=dt_to)
        page = self.paginate_queryset(qs)
        ser = TelemetryReadingSerializer(page, many=True)
        return self.get_paginated_response(ser.data) if page is not None else Response(ser.data)


class TelemetryReadingViewSet(CompanyScopedViewSet):
    serializer_class = TelemetryReadingSerializer
    http_method_names = ["get", "head", "options"]

    def get_queryset(self):
        qs = TelemetryReading.objects.select_related(
            "device", "device__project", "device__device_type"
        )
        cid = self.get_company()
        if cid:
            qs = qs.filter(device__project__company_id=cid)
        p = self.request.query_params
        if p.get("project"):
            qs = qs.filter(device__project_id=p["project"])
        if p.get("device"):
            qs = qs.filter(device_id=p["device"])
        if p.get("asset"):
            qs = qs.filter(device__asset_id=p["asset"])
        if p.get("device_type"):
            qs = qs.filter(device__device_type_id=p["device_type"])
        if p.get("date_from"):
            qs = qs.filter(timestamp__gte=p["date_from"])
        if p.get("date_to"):
            qs = qs.filter(timestamp__lte=p["date_to"])
        return qs.order_by("-timestamp")


class ScheduledReportViewSet(CompanyScopedViewSet):
    serializer_class = ScheduledReportSerializer
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        qs = ScheduledReport.objects.select_related("project", "created_by", "company")
        cid = self.get_company()
        if cid:
            qs = qs.filter(company_id=cid)
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        from datetime import timedelta

        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        project = serializer.validated_data["project"]
        cid = self.get_company()
        if cid and project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        freq = serializer.validated_data.get("frequency", "weekly")
        now = timezone.now()
        if freq == "daily":
            nxt = now + timedelta(days=1)
        elif freq == "monthly":
            nxt = now + timedelta(days=30)
        elif freq == "weekly":
            nxt = now + timedelta(weeks=1)
        else:
            logger.warning("ScheduledReportViewSet.perform_create: unrecognized frequency %r, defaulting to weekly", freq)
            nxt = now + timedelta(weeks=1)
        serializer.save(
            created_by=self.request.user,
            company_id=project.company_id,
            next_run_at=nxt,
        )


class ThresholdRuleViewSet(CompanyScopedViewSet):
    serializer_class = ThresholdRuleSerializer

    def get_queryset(self):
        qs = ThresholdRule.objects.select_related(
            "company", "project", "asset", "device", "device_type"
        )
        cid = self.get_company()
        if cid:
            qs = qs.filter(company_id=cid)
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        user = self.request.user
        if user.is_superuser or user.is_staff:
            from rest_framework.exceptions import ValidationError

            cid = self.request.data.get("company")
            if not cid:
                raise ValidationError({"company": "Required for superuser or staff."})
            serializer.save(company_id=cid)
            return
        cid = self.get_company()
        if not cid:
            from rest_framework.exceptions import ValidationError

            raise ValidationError({"detail": "No company on user."})
        serializer.save(company_id=cid)


class AlertViewSet(CompanyScopedViewSet):
    serializer_class = AlertSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        qs = Alert.objects.select_related(
            "project",
            "asset",
            "device",
            "acknowledged_by",
            "resolved_by",
            "assigned_to",
            "smart_metadata",
        ).annotate(_comment_count=Count("comments", distinct=True))
        cid = self.get_company()
        if cid:
            qs = qs.filter(company_id=cid)
        for key, field in (
            ("project", "project_id"),
            ("device", "device_id"),
            ("status", "status"),
            ("severity", "severity"),
        ):
            v = self.request.query_params.get(key)
            if v:
                qs = qs.filter(**{field: v})
        st = self.request.query_params.get("source_type")
        if st:
            qs = qs.filter(smart_metadata__source_type=st)
        return qs.order_by("-created_at")

    @action(detail=True, methods=["patch"], url_path="acknowledge")
    def acknowledge(self, request, pk=None):
        if request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        alert = self.get_object()
        alert.status = "acknowledged"
        alert.acknowledged_by = request.user
        alert.acknowledged_at = timezone.now()
        alert.save(update_fields=["status", "acknowledged_by", "acknowledged_at"])
        from apps.tg.services.audit_log import write_audit_log

        write_audit_log(
            user=request.user,
            action="alert.acknowledged",
            entity_type="alert",
            entity_id=str(alert.pk),
            metadata={
                "project_id": alert.project_id,
                "title": (alert.title or "")[:200],
            },
        )
        return Response(AlertSerializer(alert).data)

    @action(detail=True, methods=["patch"], url_path="resolve")
    def resolve(self, request, pk=None):
        if request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        alert = self.get_object()
        alert.status = "resolved"
        alert.resolved_at = timezone.now()
        alert.resolved_by = request.user
        alert.save(update_fields=["status", "resolved_at", "resolved_by"])
        from apps.tg.services.audit_log import write_audit_log

        write_audit_log(
            user=request.user,
            action="alert.resolved",
            entity_type="alert",
            entity_id=str(alert.pk),
            metadata={
                "project_id": alert.project_id,
                "title": (alert.title or "")[:200],
            },
        )
        return Response(AlertSerializer(alert).data)

    @action(detail=True, methods=["patch"], url_path="assign")
    def assign(self, request, pk=None):
        if request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        alert = self.get_object()
        user_id = request.data.get("user_id")
        if user_id is None:
            alert.assigned_to = None
        else:
            try:
                assignee = User.objects.get(pk=user_id, company_id=alert.company_id)
            except User.DoesNotExist:
                return Response({"detail": "User not found in company."}, status=status.HTTP_400_BAD_REQUEST)
            alert.assigned_to = assignee
        alert.save(update_fields=["assigned_to"])
        from apps.tg.services.audit_log import write_audit_log
        write_audit_log(
            user=request.user,
            action="alert.assigned",
            entity_type="alert",
            entity_id=str(alert.pk),
            metadata={"assigned_to_id": user_id, "project_id": alert.project_id},
        )
        return Response(AlertSerializer(alert).data)

    @action(detail=True, methods=["get", "post"], url_path="comments")
    def comments(self, request, pk=None):
        alert = self.get_object()  # already company-scoped
        if request.method == "GET":
            qs = AlertComment.objects.filter(alert=alert).select_related("author")
            return Response(AlertCommentSerializer(qs, many=True).data)
        # POST
        if request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        serializer = AlertCommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        comment = serializer.save(alert=alert, author=request.user)
        from apps.tg.services.audit_log import write_audit_log
        write_audit_log(
            user=request.user,
            action="alert.comment_added",
            entity_type="alert",
            entity_id=str(alert.pk),
            metadata={"comment_id": comment.pk, "project_id": alert.project_id},
        )
        return Response(AlertCommentSerializer(comment).data, status=status.HTTP_201_CREATED)


class AlertCommentViewSet(CompanyScopedViewSet):
    """Standalone endpoint for alert comments (supports ?alert=<id> filtering)."""

    serializer_class = AlertCommentSerializer
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_queryset(self):
        qs = AlertComment.objects.select_related("author", "alert")
        cid = self.get_company()
        if cid:
            qs = qs.filter(alert__company_id=cid)
        alert_id = self.request.query_params.get("alert")
        if alert_id:
            qs = qs.filter(alert_id=alert_id)
        return qs.order_by("created_at")

    def perform_create(self, serializer):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        alert = serializer.validated_data["alert"]
        cid = self.get_company()
        if cid and alert.company_id != cid:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        serializer.save(author=self.request.user)

    def perform_destroy(self, instance):
        # Authors can delete their own; owners/engineers can delete any
        user = self.request.user
        if instance.author_id != user.pk and user.role not in ("owner", "engineer"):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        instance.soft_delete()


class MonitoringNoteViewSet(CompanyScopedViewSet):
    serializer_class = MonitoringNoteSerializer

    def get_queryset(self):
        qs = MonitoringNote.objects.select_related("author", "project", "asset", "report")
        cid = self.get_company()
        if cid:
            qs = qs.filter(
                Q(project__company_id=cid) | Q(asset__project__company_id=cid)
            ).distinct()
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class ReportViewSet(CompanyScopedViewSet):
    serializer_class = ReportSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        qs = Report.objects.select_related("project", "generated_by")
        cid = self.get_company()
        if cid:
            qs = qs.filter(project__company_id=cid)
        return qs.order_by("-created_at")

    def create(self, request, *args, **kwargs):
        if request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        ser = ReportGenerateSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        project = ser.validated_data["project"]
        cid = self.get_company()
        if cid and project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        note_body = ser.validated_data.get("note_body") or ""
        params = dict(ser.validated_data.get("parameters") or {})
        params["compiled_notes"] = note_body
        report = Report.objects.create(
            project=project,
            report_type=ser.validated_data.get("report_type", "monitoring_summary"),
            generated_by=request.user,
            parameters=params,
            status="pending",
        )
        if note_body.strip():
            MonitoringNote.objects.create(
                project=project,
                author=request.user,
                body=note_body.strip(),
                report=report,
            )
        generate_report_task.delay(report.id)
        return Response(ReportSerializer(report).data, status=status.HTTP_202_ACCEPTED)


class ExportJobViewSet(CompanyScopedViewSet):
    serializer_class = ExportJobSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        qs = ExportJob.objects.filter(user=self.request.user)
        return qs.order_by("-created_at")

    def create(self, request, *args, **kwargs):
        if request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        ser = ExportRequestSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        cid = self.get_company()
        f = {}
        if ser.validated_data.get("project"):
            p = ser.validated_data["project"]
            if cid and p.company_id != cid:
                from rest_framework.exceptions import PermissionDenied

                raise PermissionDenied()
            f["project_id"] = p.id
        if ser.validated_data.get("device"):
            d = ser.validated_data["device"]
            if cid and d.project.company_id != cid:
                from rest_framework.exceptions import PermissionDenied

                raise PermissionDenied()
            f["device_id"] = d.id
        if ser.validated_data.get("asset"):
            a = ser.validated_data["asset"]
            if cid and a.project.company_id != cid:
                from rest_framework.exceptions import PermissionDenied

                raise PermissionDenied()
            f["asset_id"] = a.id
        if ser.validated_data.get("device_type"):
            f["device_type_id"] = ser.validated_data["device_type"].id
        df = ser.validated_data.get("date_from")
        dt = ser.validated_data.get("date_to")
        if df:
            f["date_from"] = df.isoformat() if hasattr(df, "isoformat") else str(df)
        if dt:
            f["date_to"] = dt.isoformat() if hasattr(dt, "isoformat") else str(dt)

        job = ExportJob.objects.create(
            user=request.user,
            export_type=ser.validated_data["export_type"],
            filters=f,
            status="pending",
        )
        process_export_job.delay(job.id)
        return Response(ExportJobSerializer(job).data, status=status.HTTP_202_ACCEPTED)


class AnomalyEventViewSet(CompanyScopedViewSet):
    serializer_class = AnomalyEventSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        qs = AnomalyEvent.objects.select_related(
            "project", "asset", "device", "device__device_type"
        )
        cid = self.get_company()
        if cid:
            qs = qs.filter(project__company_id=cid)
        p = self.request.query_params
        for k, fld in (
            ("project", "project_id"),
            ("asset", "asset_id"),
            ("device", "device_id"),
            ("severity", "severity"),
            ("measurement_key", "measurement_key"),
            ("status", "status"),
        ):
            if p.get(k):
                qs = qs.filter(**{fld: p[k]})
        if p.get("device_type"):
            qs = qs.filter(device__device_type__slug=p["device_type"])
        if p.get("detected_at_from"):
            qs = qs.filter(detected_at__gte=p["detected_at_from"])
        if p.get("detected_at_to"):
            qs = qs.filter(detected_at__lte=p["detected_at_to"])
        return qs.order_by("-detected_at")

    @action(detail=True, methods=["patch"], url_path="acknowledge")
    def acknowledge(self, request, pk=None):
        from rest_framework.exceptions import PermissionDenied
        from rest_framework.response import Response
        if request.user.role == "viewer":
            raise PermissionDenied()
        event = self.get_object()
        event.status = "acknowledged"
        event.save(update_fields=["status"])
        from apps.tg.services.audit_log import write_audit_log
        write_audit_log(
            user=request.user,
            action="anomaly_event.acknowledged",
            entity_type="anomaly_event",
            entity_id=str(event.pk),
            metadata={"project_id": event.project_id, "measurement_key": event.measurement_key},
        )
        return Response(self.get_serializer(event).data)

    @action(detail=True, methods=["patch"], url_path="dismiss")
    def dismiss(self, request, pk=None):
        from rest_framework.exceptions import PermissionDenied
        from rest_framework.response import Response
        if request.user.role == "viewer":
            raise PermissionDenied()
        event = self.get_object()
        event.status = "dismissed"
        event.save(update_fields=["status"])
        from apps.tg.services.audit_log import write_audit_log
        write_audit_log(
            user=request.user,
            action="anomaly_event.dismissed",
            entity_type="anomaly_event",
            entity_id=str(event.pk),
            metadata={"project_id": event.project_id, "measurement_key": event.measurement_key},
        )
        return Response(self.get_serializer(event).data)


class PredictiveInsightViewSet(CompanyScopedViewSet):
    serializer_class = PredictiveInsightSerializer
    http_method_names = ["get", "head", "options"]

    def get_queryset(self):
        qs = PredictiveInsight.objects.select_related("project", "asset", "device")
        cid = self.get_company()
        if cid:
            qs = qs.filter(project__company_id=cid)
        p = self.request.query_params
        for k, fld in (
            ("project", "project_id"),
            ("asset", "asset_id"),
            ("device", "device_id"),
            ("measurement_key", "measurement_key"),
            ("risk_level", "risk_level"),
            ("forecast_horizon", "forecast_horizon"),
        ):
            if p.get(k):
                qs = qs.filter(**{fld: p[k]})
        if p.get("device_type"):
            qs = qs.filter(device__device_type__slug=p["device_type"])
        if p.get("generated_at_from"):
            qs = qs.filter(generated_at__gte=p["generated_at_from"])
        if p.get("generated_at_to"):
            qs = qs.filter(generated_at__lte=p["generated_at_to"])
        return qs.order_by("-generated_at")


class MonitoringSummaryViewSet(CompanyScopedViewSet):
    serializer_class = MonitoringSummarySerializer
    http_method_names = ["get", "head", "options"]

    def get_queryset(self):
        qs = MonitoringSummary.objects.select_related("project", "asset", "device")
        cid = self.get_company()
        if cid:
            qs = qs.filter(project__company_id=cid)
        p = self.request.query_params
        if p.get("project"):
            qs = qs.filter(project_id=p["project"])
        if p.get("summary_type"):
            qs = qs.filter(summary_type=p["summary_type"])
        return qs.order_by("-created_at")

    @action(detail=False, methods=["post"], url_path="generate")
    def generate(self, request):
        if request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        ser = SummaryGenerateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        project = ser.validated_data["project"]
        cid = self.get_company()
        if cid and project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied()
        from apps.tg.services.summary_builder import build_project_summary_text

        stype = ser.validated_data.get("summary_type") or "date_range"
        text = build_project_summary_text(
            project,
            ser.validated_data["period_start"],
            ser.validated_data["period_end"],
            summary_type=stype,
        )
        asset = ser.validated_data.get("asset")
        device = ser.validated_data.get("device")
        if asset and asset.project_id != project.id:
            from rest_framework.exceptions import ValidationError

            raise ValidationError({"asset": "Asset must belong to project."})
        if device and device.project_id != project.id:
            from rest_framework.exceptions import ValidationError

            raise ValidationError({"device": "Device must belong to project."})
        row = MonitoringSummary.objects.create(
            project=project,
            asset=asset,
            device=device,
            period_start=ser.validated_data["period_start"],
            period_end=ser.validated_data["period_end"],
            summary_type=stype,
            generated_text=text,
            created_by_system=True,
        )
        return Response(MonitoringSummarySerializer(row).data, status=status.HTTP_201_CREATED)


class AssistantQueryView(APIView):
    """POST allowed for all authenticated roles (read-only retrieval only)."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        from apps.tg import views_ai

        return views_ai.process_assistant_query(request)


class BillingPlanView(APIView):
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def get(self, request):
        return Response(build_billing_plan_response(request.user))


def _iot_ingest_impl(request, *, vendor=None, ingest_source="http"):
    """
    Shared device/gateway ingest: normalize, validate body, X-Device-Key, then pipeline.

    ``ingest_source`` is stored on ``TelemetryReading`` (e.g. http, bridge).
    """
    from apps.tg.services.simple_ingest_normalize import normalize_simple_ingest_body

    raw_key = request.headers.get("X-Device-Key") or request.META.get("HTTP_X_DEVICE_KEY")
    raw_data = dict(request.data) if hasattr(request.data, "keys") else {}
    raw_data = normalize_simple_ingest_body(raw_data)
    if "device_serial" not in raw_data and isinstance(raw_data.get("serial"), str):
        raw_data["device_serial"] = raw_data["serial"]
    serial_raw = raw_data.get("device_serial")
    serial = (serial_raw or "").strip() if isinstance(serial_raw, str) else ""
    if not serial:
        return Response(
            {
                "detail": "device_serial is required in the JSON body.",
                "code": "missing_device_serial",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    device = (
        Device.objects.select_related(
            "project", "project__company", "asset", "device_type"
        )
        .filter(serial_number=serial)
        .first()
    )
    rate_id = str(device.pk) if device else f"s:{serial[:64]}"
    if _iot_ingest_rate_exceeded(request, rate_id):
        iot_ingest_logger.warning("ingest_rate_limited serial=%s rate_id=%s", serial, rate_id)
        return Response(
            {"detail": "Too many requests. Retry later.", "code": "rate_limited"},
            status=status.HTTP_429_TOO_MANY_REQUESTS,
        )

    if not device:
        iot_ingest_logger.info("ingest_unknown_device serial=%s", serial)
        return Response(
            {"detail": "Unknown device_serial.", "code": "unknown_device"},
            status=status.HTTP_404_NOT_FOUND,
        )

    try:
        normalized, ingest_meta = normalize_ingest_payload_with_meta(
            raw_data, device, url_vendor=vendor
        )
    except UnknownAdapterError as exc:
        iot_ingest_logger.info(
            "ingest_unknown_adapter serial=%s slug=%s device_id=%s",
            serial,
            getattr(exc, "adapter_slug", ""),
            device.pk,
        )
        return Response(
            {"detail": exc.message, "code": exc.code},
            status=status.HTTP_400_BAD_REQUEST,
        )
    except IngestAdapterError as exc:
        iot_ingest_logger.warning(
            "ingest_normalize_failed serial=%s device_id=%s code=%s",
            serial,
            device.pk,
            exc.code,
        )
        return Response(
            {"detail": exc.message, "code": exc.code},
            status=status.HTTP_400_BAD_REQUEST,
        )

    raw_for_db = copy.deepcopy(raw_data)
    if ingest_meta:
        raw_for_db["_ingest_meta"] = ingest_meta

    ser = IngestSerializer(data=normalized)
    ser.is_valid(raise_exception=True)

    if not raw_key or not str(raw_key).strip():
        iot_ingest_logger.info("ingest_missing_key_header serial=%s device_id=%s", serial, device.pk)
        return Response(
            {
                "detail": "Missing X-Device-Key header.",
                "code": "missing_device_key_header",
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if device.onboarding_state == "retired":
        iot_ingest_logger.info("ingest_device_retired serial=%s device_id=%s", serial, device.pk)
        return Response(
            {"detail": "Device is retired.", "code": "device_retired"},
            status=status.HTTP_403_FORBIDDEN,
        )
    if device.onboarding_state == "draft":
        iot_ingest_logger.info("ingest_device_draft serial=%s device_id=%s", serial, device.pk)
        return Response(
            {
                "detail": "Device is draft; complete registration before ingest.",
                "code": "device_draft",
            },
            status=status.HTTP_403_FORBIDDEN,
        )

    if not device.api_key_hash:
        iot_ingest_logger.info("ingest_no_credentials serial=%s device_id=%s", serial, device.pk)
        return Response(
            {
                "detail": "No API key issued for this device yet.",
                "code": "no_credentials_issued",
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )
    if device.api_key_hash != Device.hash_api_key(raw_key.strip()):
        iot_ingest_logger.info("ingest_invalid_key serial=%s device_id=%s", serial, device.pk)
        return Response(
            {"detail": "Invalid API key.", "code": "invalid_api_key"},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    iot_ingest_logger.debug("ingest_ok serial=%s device_id=%s source=%s", serial, device.pk, ingest_source)
    return process_device_telemetry(
        request, device, ser.validated_data, raw_for_db, ingest_source=ingest_source
    )


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def iot_ingest(request, vendor=None):
    """
    Device / gateway ingestion.
    Authenticate with header: X-Device-Key: <plaintext key issued at device registration>.
    Body: IngestSerializer fields (device_serial, timestamp, measurements, ...).

    Optional URL suffix ``/api/iot/ingest/<vendor>/`` forces the named adapter (e.g. shelly).
    Otherwise: merged ``ingest_mapping.adapter`` (device metadata over type), then
    ``DeviceType.ingest_adapter``, then ``generic_http``.

    Aliases: ``POST /api/iot/ingest/push/`` (same as this URL), ``POST /api/iot/ingest/bridge/``
    (same auth and body; readings tagged ``ingest_source=bridge``),
    ``POST /api/ingest/`` (same as default iot ingest).

    Error ``code`` values: missing_device_serial, unknown_device, rate_limited,
    unknown_adapter, normalize_failed,
    missing_device_key_header, no_credentials_issued, invalid_api_key,
    device_retired, device_draft (403 from pipeline), validation errors (400).
    """
    return _iot_ingest_impl(request, vendor=vendor, ingest_source="http")


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def universal_ingest(request):
    """Alias for ``POST /api/iot/ingest/`` (contract compatibility)."""
    return _iot_ingest_impl(request, vendor=None, ingest_source="http")


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def iot_ingest_push(request):
    """Alias for default push ingest; same behavior as ``POST /api/iot/ingest/``."""
    return _iot_ingest_impl(request, vendor=None, ingest_source="http")


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def iot_ingest_bridge(request):
    """Edge bridge forward: same contract as push; ``ingest_source=bridge`` on stored readings."""
    return _iot_ingest_impl(request, vendor=None, ingest_source="bridge")


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def device_enroll(request):
    """
    First-boot enrollment: exchange a one-time token for a permanent API key.

    Body: {"serial": "<device_serial>", "enrollment_token": "<token from device creation>"}
    Response: {"api_key": "<key>", "device_id": <id>, "serial": "<serial>", "ingest_url": "/api/iot/ingest/"}

    The enrollment token is valid for 24 hours and single-use. After this call the
    device stores the returned api_key in NVS and uses it as X-Device-Key on all
    subsequent ingest requests. The token cannot be reused.

    Error codes: missing_fields (400), unknown_device (404), invalid_enrollment_token (401).
    """
    from apps.tg.models import DeviceEnrollmentToken
    from apps.tg.services.device_lifecycle import issue_device_credentials

    serial = (request.data.get("serial") or "").strip()
    token_raw = (request.data.get("enrollment_token") or "").strip()

    if not serial or not token_raw:
        return Response(
            {"detail": "serial and enrollment_token are required.", "code": "missing_fields"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    device = Device.objects.filter(serial_number=serial).select_related("project").first()
    if not device:
        return Response(
            {"detail": "Unknown device.", "code": "unknown_device"},
            status=status.HTTP_404_NOT_FOUND,
        )

    token_obj = DeviceEnrollmentToken.objects.filter(
        device=device, token=token_raw, used=False
    ).first()
    if not token_obj or not token_obj.is_valid:
        return Response(
            {"detail": "Invalid or expired enrollment token.", "code": "invalid_enrollment_token"},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    raw_key = issue_device_credentials(device, user=None)
    token_obj.used = True
    token_obj.save(update_fields=["used"])

    return Response({
        "api_key": raw_key,
        "device_id": device.id,
        "serial": device.serial_number,
        "ingest_url": "/api/iot/ingest/",
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsStaffOrSuperuser])
def ingest_normalize_preview(request):
    """
    Staff-only: normalize raw JSON for a device without persisting a reading.
    Body: ``device_id`` (int), ``payload`` (object), optional ``url_vendor`` (slug).
    """
    device_id = request.data.get("device_id")
    payload = request.data.get("payload")
    if payload is None:
        payload = request.data.get("raw")
    url_vendor = request.data.get("url_vendor")
    if device_id is None:
        return Response(
            {"detail": "device_id is required.", "code": "missing_device_id"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    try:
        pk = int(device_id)
    except (TypeError, ValueError):
        return Response(
            {"detail": "device_id must be an integer.", "code": "invalid_device_id"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if not isinstance(payload, dict):
        return Response(
            {"detail": "payload must be a JSON object.", "code": "invalid_payload"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    uv = url_vendor.strip() if isinstance(url_vendor, str) else None
    device = get_object_or_404(
        Device.objects.select_related("device_type", "project", "project__company", "asset"),
        pk=pk,
    )
    try:
        normalized, ingest_meta = normalize_ingest_payload_with_meta(
            payload, device, url_vendor=uv or None
        )
    except UnknownAdapterError as exc:
        return Response(
            {"detail": exc.message, "code": exc.code},
            status=status.HTTP_400_BAD_REQUEST,
        )
    except IngestAdapterError as exc:
        return Response(
            {"detail": exc.message, "code": exc.code},
            status=status.HTTP_400_BAD_REQUEST,
        )
    ser = IngestSerializer(data=normalized)
    body: dict = {"normalized": normalized, "ingest_meta": ingest_meta}
    if ser.is_valid():
        body["serializer_valid"] = True
        body["validated"] = ser.validated_data
    else:
        body["serializer_valid"] = False
        body["serializer_errors"] = ser.errors
    return Response(body)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_csv_readings(request):
    """Alias for synchronous CSV export (same as ``GET /api/readings/export/``)."""
    return _readings_export_impl(request)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_report_meta(request):
    """Discoverability for PDF/async exports (no file generated on this URL)."""
    return Response(
        {
            "detail": (
                "This URL does not stream a PDF. Use POST /api/reports/ for PDF generation, "
                "POST /api/export-jobs/ for async CSV/XLSX, or GET /api/export/csv/ for sync CSV."
            ),
            "post_reports": "/api/reports/",
            "post_export_jobs": "/api/export-jobs/",
            "get_csv": "/api/export/csv/",
        }
    )


def _readings_export_impl(request):
    """Synchronous CSV export implementation (shared by readings_export and export_csv_readings)."""
    qs = TelemetryReading.objects.select_related(
        "device", "device__device_type", "device__asset", "device__project"
    ).order_by("-timestamp")
    cid = request.user.company_id
    if cid and not (request.user.is_superuser or request.user.is_staff):
        qs = qs.filter(device__project__company_id=cid)
    p = request.query_params
    if p.get("project"):
        qs = qs.filter(device__project_id=p["project"])
    if p.get("device"):
        qs = qs.filter(device_id=p["device"])
    if p.get("date_from"):
        qs = qs.filter(timestamp__gte=p["date_from"])
    if p.get("date_to"):
        qs = qs.filter(timestamp__lte=p["date_to"])

    import csv
    import io

    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(
        [
            "timestamp",
            "device_serial",
            "device_type",
            "asset",
            "measurement_key",
            "value",
            "battery",
            "signal_strength",
        ]
    )
    for r in qs[:50_000]:
        asset = r.device.asset.name if r.device.asset else ""
        for key, val in (r.measurements or {}).items():
            w.writerow(
                [
                    r.timestamp.isoformat(),
                    r.device.serial_number,
                    r.device.device_type.slug,
                    asset,
                    key,
                    val,
                    r.battery,
                    r.signal_strength,
                ]
            )
    resp = HttpResponse(buf.getvalue(), content_type="text/csv")
    resp["Content-Disposition"] = 'attachment; filename="readings_export.csv"'
    return resp


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def readings_export(request):
    """Synchronous CSV export (small/medium datasets). For large exports use ExportJob."""
    return _readings_export_impl(request)


@csrf_exempt
@require_POST
def stripe_billing_webhook(request):
    """
    Stripe → Django: verify signature and merge invoice/subscription data into Company.billing_meta.
    Configure endpoint URL in Stripe Dashboard: POST /api/billing/stripe-webhook/
    Set STRIPE_WEBHOOK_SECRET to the signing secret for this endpoint.
    Checkout sessions should include metadata.company_id (Django Company pk).
    """
    secret = getattr(settings, "STRIPE_WEBHOOK_SECRET", "") or ""
    if not secret.strip():
        logger.warning("stripe_billing_webhook: STRIPE_WEBHOOK_SECRET is unset")
        return HttpResponseBadRequest("webhook disabled")
    payload = request.body
    sig_header = request.META.get("HTTP_STRIPE_SIGNATURE", "")
    try:
        import stripe
        from stripe._error import SignatureVerificationError

        event_obj = stripe.Webhook.construct_event(
            payload, sig_header, secret.strip()
        )
    except ValueError as exc:
        logger.warning("stripe_billing_webhook: invalid payload: %s", exc)
        return HttpResponseBadRequest("invalid payload")
    except SignatureVerificationError as exc:
        logger.warning("stripe_billing_webhook: bad signature: %s", exc)
        return HttpResponseBadRequest("invalid signature")

    # Idempotency: skip events already processed
    from apps.tg.models import StripeEventLog
    event_id = event_obj.get("id", "")
    if event_id:
        _, created = StripeEventLog.objects.get_or_create(
            stripe_event_id=event_id,
            defaults={"event_type": event_obj.get("type", "")},
        )
        if not created:
            logger.info("stripe_billing_webhook: duplicate event %s, skipping", event_id)
            return HttpResponse(status=200)

    try:
        apply_stripe_event(event_obj.to_dict())
    except Exception:
        logger.exception("stripe_billing_webhook: handler failed for event %s", event_id)
        # Return 200 so Stripe does not retry indefinitely; the error is logged for manual review.
        return HttpResponse(status=200)
    return HttpResponse(status=200)


# ── Invitation Views ──────────────────────────────────────────────────────────

class InviteView(APIView):
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def post(self, request):
        from apps.tg.services.invitation_service import create_invitation

        email = (request.data.get("email") or "").strip().lower()
        role = (request.data.get("role") or "engineer").strip()
        if not email:
            return Response({"detail": "email is required."}, status=status.HTTP_400_BAD_REQUEST)
        valid_roles = ["owner", "engineer", "project_manager", "consultant", "viewer"]
        if role not in valid_roles:
            return Response({"detail": f"Invalid role. Choose from: {', '.join(valid_roles)}"}, status=status.HTTP_400_BAD_REQUEST)
        company = request.user.company
        if not company:
            return Response({"detail": "No company associated with your account."}, status=status.HTTP_400_BAD_REQUEST)
        # Don't invite existing members
        if User.objects.filter(company=company, email__iexact=email).exists():
            return Response({"detail": "This user is already a member of your company."}, status=status.HTTP_400_BAD_REQUEST)
        invite = create_invitation(company=company, invited_by=request.user, email=email, role=role)
        from apps.tg.serializers import InvitationTokenSerializer
        return Response(InvitationTokenSerializer(invite).data, status=status.HTTP_201_CREATED)


class AcceptInviteView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        """Return invite metadata for pre-filling the acceptance form."""
        from apps.tg.models import InvitationToken
        from apps.tg.serializers import InvitationTokenSerializer
        token_str = request.query_params.get("token", "").strip()
        if not token_str:
            return Response({"detail": "token is required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            invite = InvitationToken.objects.select_related("company", "invited_by").get(token=token_str)
        except InvitationToken.DoesNotExist:
            return Response({"detail": "Invalid or expired invitation."}, status=status.HTTP_404_NOT_FOUND)
        if not invite.is_pending:
            return Response({"detail": "This invitation has already been accepted or has expired."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(InvitationTokenSerializer(invite).data)

    def post(self, request):
        """Accept the invite and create the user account."""
        from apps.tg.services.invitation_service import accept_invitation
        from apps.tg.serializers import TgTokenObtainPairSerializer

        token_str = request.data.get("token", "").strip()
        password = request.data.get("password", "")
        first_name = (request.data.get("first_name") or "").strip()[:150]
        last_name = (request.data.get("last_name") or "").strip()[:150]

        if not token_str or not password:
            return Response({"detail": "token and password are required."}, status=status.HTTP_400_BAD_REQUEST)

        user, error = accept_invitation(token_str, password, first_name, last_name)
        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)

        from apps.tg.serializers import UserSerializer
        refresh = TgTokenObtainPairSerializer.get_token(user)
        return Response(
            {
                "refresh": str(refresh),
                "access": str(refresh.access_token),
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


# ── Password Reset Views ──────────────────────────────────────────────────────

class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if _auth_rate_exceeded(request):
            return Response(
                {"detail": "Too many requests. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )
        from apps.tg.services.password_reset_service import request_password_reset
        email = (request.data.get("email") or "").strip()
        if not email:
            return Response({"detail": "email is required."}, status=status.HTTP_400_BAD_REQUEST)
        request_password_reset(email)
        return Response({"detail": "If an account with that email exists, a reset link has been sent."})


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        from apps.tg.services.password_reset_service import confirm_password_reset
        token_str = (request.data.get("token") or "").strip()
        new_password = request.data.get("new_password") or ""
        if not token_str or not new_password:
            return Response({"detail": "token and new_password are required."}, status=status.HTTP_400_BAD_REQUEST)
        user, error = confirm_password_reset(token_str, new_password)
        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"detail": "Password has been reset. You can now sign in."})


# ── Email Verification Views ──────────────────────────────────────────────────

class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        from apps.tg.services.email_verification_service import confirm_email_verification
        token_str = (request.data.get("token") or "").strip()
        if not token_str:
            return Response({"detail": "token is required."}, status=status.HTTP_400_BAD_REQUEST)
        user, error = confirm_email_verification(token_str)
        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"detail": "Email verified successfully. You can now sign in."})


# ── Stripe Customer Portal ────────────────────────────────────────────────────

class StripePortalSessionView(APIView):
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def post(self, request):
        stripe_key = getattr(settings, "STRIPE_SECRET_KEY", "") or ""
        if not stripe_key.strip():
            return Response({"detail": "Stripe is not configured on this server."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        company = request.user.company
        if not company:
            return Response({"detail": "No company associated with your account."}, status=status.HTTP_400_BAD_REQUEST)
        customer_id = (company.billing_meta or {}).get("stripe_customer_id")
        if not customer_id:
            return Response({"detail": "No Stripe customer on file. Contact support to set up billing."}, status=status.HTTP_400_BAD_REQUEST)
        return_url = (
            request.data.get("return_url")
            or getattr(settings, "FRONTEND_BASE_URL", "http://localhost:3000") + "/dashboard/billing"
        )
        try:
            import stripe
            stripe.api_key = stripe_key.strip()
            session = stripe.billing_portal.Session.create(
                customer=customer_id,
                return_url=return_url,
            )
            return Response({"url": session.url})
        except Exception as exc:
            logger.error("stripe_portal_session_failed: %s", exc)
            return Response({"detail": "Could not create Stripe portal session."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ── Outgoing Webhooks ─────────────────────────────────────────────────────────

class OutgoingWebhookViewSet(CompanyScopedViewSet):
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_serializer_class(self):
        from apps.tg.serializers import OutgoingWebhookSerializer
        return OutgoingWebhookSerializer

    def get_queryset(self):
        from apps.tg.models import OutgoingWebhook
        qs = OutgoingWebhook.objects.all()
        cid = self.get_company()
        if cid:
            qs = qs.filter(company_id=cid)
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        company = self.request.user.company
        serializer.save(company=company)

    def perform_update(self, serializer):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        instance.delete()

    @action(detail=True, methods=["get"], url_path="deliveries")
    def deliveries(self, request, pk=None):
        from apps.tg.models import WebhookDelivery
        from apps.tg.serializers import WebhookDeliverySerializer
        hook = self.get_object()
        logs = WebhookDelivery.objects.filter(webhook=hook).order_by("-created_at")[:100]
        return Response(WebhookDeliverySerializer(logs, many=True).data)


# ── Notification Channels ─────────────────────────────────────────────────────

class NotificationChannelViewSet(CompanyScopedViewSet):
    """Company-level Slack/Teams/email/SMS notification routing with severity filters."""

    serializer_class = NotificationChannelSerializer
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        qs = NotificationChannel.objects.all()
        cid = self.get_company()
        if cid:
            qs = qs.filter(company_id=cid)
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        serializer.save(company=self.request.user.company)

    def perform_update(self, serializer):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role == "viewer":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        instance.delete()


# ── Telemetry Aggregation ─────────────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def readings_aggregate(request):
    """
    Aggregate TelemetryReading by time bucket.

    Query params:
      device           (required) — device PK
      measurement_key  (required) — key inside measurements JSONField
      date_from        (ISO 8601)
      date_to          (ISO 8601)
      bucket           1h | 6h | 1d | 1w  (default: 1h)
      agg              avg | min | max | sum | count  (default: avg)

    Returns: [{bucket_start, value}]
    """
    from django.db.models import Avg, FloatField, Max, Min, Sum
    from django.db.models.functions import Cast, TruncDate, TruncHour, TruncWeek
    from django.db.models.fields.json import KeyTextTransform

    device_id = request.query_params.get("device")
    mkey = request.query_params.get("measurement_key")
    if not device_id or not mkey:
        return Response(
            {"detail": "device and measurement_key are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Company isolation
    try:
        device = Device.objects.select_related("project").get(pk=device_id)
    except Device.DoesNotExist:
        return Response({"detail": "Device not found."}, status=status.HTTP_404_NOT_FOUND)
    cid = request.user.company_id
    if cid and not (request.user.is_staff or request.user.is_superuser):
        if device.project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()

    qs = TelemetryReading.objects.filter(
        device=device,
        measurements__has_key=mkey,
    )

    date_from = request.query_params.get("date_from")
    date_to = request.query_params.get("date_to")
    if date_from and date_to:
        from datetime import timedelta

        from django.utils.dateparse import parse_datetime as _pd

        dt_from = _pd(date_from)
        dt_to = _pd(date_to)
        if dt_from and dt_to and (dt_to - dt_from) > timedelta(days=90):
            return Response(
                {"detail": "Date range must not exceed 90 days. Use date_from and date_to within a 90-day window."},
                status=status.HTTP_400_BAD_REQUEST,
            )
    if date_from:
        qs = qs.filter(timestamp__gte=date_from)
    if date_to:
        qs = qs.filter(timestamp__lte=date_to)

    bucket = request.query_params.get("bucket", "1h")
    agg_func_name = request.query_params.get("agg", "avg")

    AGG_MAP = {"avg": Avg, "min": Min, "max": Max, "sum": Sum, "count": Sum}
    agg_cls = AGG_MAP.get(agg_func_name, Avg)

    TRUNC_MAP = {"1h": TruncHour, "6h": TruncHour, "1d": TruncDate, "1w": TruncWeek}
    trunc_fn = TRUNC_MAP.get(bucket, TruncHour)

    qs = (
        qs.annotate(val=Cast(KeyTextTransform(mkey, "measurements"), FloatField()))
        .annotate(bucket_start=trunc_fn("timestamp"))
        .values("bucket_start")
        .annotate(value=agg_cls("val"))
        .order_by("bucket_start")
    )

    # For 6h bucket, post-process to group into 6-hour windows
    if bucket == "6h":
        from collections import defaultdict
        buckets: dict = defaultdict(list)
        for row in qs:
            if row["bucket_start"] and row["value"] is not None:
                h = row["bucket_start"].replace(
                    hour=(row["bucket_start"].hour // 6) * 6,
                    minute=0, second=0, microsecond=0,
                )
                buckets[h].append(row["value"])
        import statistics
        result = [
            {"bucket_start": k.isoformat(), "value": statistics.mean(v) if agg_func_name == "avg" else sum(v)}
            for k, v in sorted(buckets.items())
        ]
    else:
        result = [
            {
                "bucket_start": row["bucket_start"].isoformat() if row["bucket_start"] else None,
                "value": row["value"],
            }
            for row in qs
            if row["bucket_start"] is not None
        ]

    return Response(result)


# ── Data Retention Policies ───────────────────────────────────────────────────

class DataRetentionPolicyViewSet(CompanyScopedViewSet):
    """Owner-only management of per-company (and per-device-type) TTL policies."""

    serializer_class = DataRetentionPolicySerializer
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        qs = DataRetentionPolicy.objects.select_related("device_type", "created_by")
        cid = self.get_company()
        if cid:
            qs = qs.filter(company_id=cid)
        return qs.order_by("device_type__name")

    def _require_owner(self):
        if self.request.user.role != "owner" and not (
            self.request.user.is_staff or self.request.user.is_superuser
        ):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only owners can manage retention policies.")

    def perform_create(self, serializer):
        self._require_owner()
        serializer.save(
            company=self.request.user.company,
            created_by=self.request.user,
        )

    def perform_update(self, serializer):
        self._require_owner()
        serializer.save()

    def perform_destroy(self, instance):
        self._require_owner()
        instance.delete()


# ── Device Commands (RPC) ─────────────────────────────────────────────────────

class DeviceCommandViewSet(CompanyScopedViewSet):
    """Issue and track commands sent to devices."""

    serializer_class = DeviceCommandSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        qs = DeviceCommand.objects.select_related("device", "issued_by")
        cid = self.get_company()
        if cid:
            qs = qs.filter(device__project__company_id=cid)
        device_id = self.request.query_params.get("device")
        if device_id:
            qs = qs.filter(device_id=device_id)
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        if self.request.user.role in ("viewer", "consultant"):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        device = serializer.validated_data["device"]
        cid = self.get_company()
        if cid and device.project.company_id != cid:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        from apps.tg.services.device_commands import issue_command
        issue_command(
            device=device,
            method=serializer.validated_data["method"],
            params=serializer.validated_data.get("params", {}),
            issued_by=self.request.user,
        )


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def device_poll_commands(request):
    """
    Device polls for pending commands.
    GET /api/iot/commands/poll/?serial=<serial>
    Requires X-Device-Key header matching the device's api_key_hash.
    Returns pending commands and marks them as 'sent'.
    """
    serial = request.query_params.get("serial")
    if not serial:
        return Response({"detail": "serial required."}, status=status.HTTP_400_BAD_REQUEST)
    raw_key = request.headers.get("X-Device-Key", "")
    if not raw_key:
        return Response({"detail": "X-Device-Key required."}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        device = Device.objects.get(serial_number=serial)
    except Device.DoesNotExist:
        return Response({"detail": "Device not found."}, status=status.HTTP_404_NOT_FOUND)
    if device.api_key_hash != Device.hash_api_key(raw_key):
        return Response({"detail": "Invalid key."}, status=status.HTTP_403_FORBIDDEN)
    pending = DeviceCommand.objects.filter(device=device, status="pending")
    now = timezone.now()
    ids = list(pending.values_list("pk", flat=True))
    pending.update(status="sent", sent_at=now)
    commands = DeviceCommand.objects.filter(pk__in=ids).select_related("issued_by", "device")
    return Response(DeviceCommandSerializer(commands, many=True).data)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def device_command_result(request):
    """
    Device POSTs command result.
    POST /api/iot/commands/result/
    Requires X-Device-Key header.
    Body: {command_id, serial, status, result, error_message}
    """
    serial = request.data.get("serial")
    raw_key = request.headers.get("X-Device-Key", "")
    command_id = request.data.get("command_id")
    if not serial or not raw_key or not command_id:
        return Response(
            {"detail": "serial, X-Device-Key, and command_id are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    try:
        device = Device.objects.get(serial_number=serial)
    except Device.DoesNotExist:
        return Response({"detail": "Device not found."}, status=status.HTTP_404_NOT_FOUND)
    if device.api_key_hash != Device.hash_api_key(raw_key):
        return Response({"detail": "Invalid key."}, status=status.HTTP_403_FORBIDDEN)
    try:
        cmd = DeviceCommand.objects.get(pk=command_id, device=device)
    except DeviceCommand.DoesNotExist:
        return Response({"detail": "Command not found."}, status=status.HTTP_404_NOT_FOUND)
    result_status = request.data.get("status", "completed")
    if result_status not in ("completed", "failed", "acknowledged"):
        result_status = "completed"
    cmd.status = result_status
    cmd.result = request.data.get("result") or {}
    cmd.error_message = request.data.get("error_message") or ""
    cmd.completed_at = timezone.now()
    cmd.save(update_fields=["status", "result", "error_message", "completed_at"])
    return Response({"status": cmd.status})


class TelemetryUploadViewSet(CompanyScopedViewSet):
    """
    POST /api/telemetry-uploads/        — upload CSV, parse, analyze
    GET  /api/telemetry-uploads/        — list uploads for company
    GET  /api/telemetry-uploads/{id}/   — retrieve single upload + analysis
    POST /api/telemetry-uploads/{id}/reanalyze/ — re-run AI analysis
    """

    serializer_class = UploadedTelemetryFileSerializer
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_queryset(self):
        cid = self.request.user.company_id
        return UploadedTelemetryFile.objects.filter(company_id=cid).select_related("uploaded_by")

    def create(self, request):
        uploaded = request.FILES.get("file")
        if not uploaded:
            return Response({"detail": "No file uploaded."}, status=status.HTTP_400_BAD_REQUEST)

        # 10 MB guard (settings default; no FileField size validator)
        if uploaded.size > 10 * 1024 * 1024:
            return Response(
                {"detail": "File too large. Maximum size is 10 MB."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        original_name = uploaded.name or "upload.csv"
        if not original_name.lower().endswith(".csv"):
            return Response(
                {"detail": "Only CSV files are accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Resolve optional FK ids — scope each to the user's company to prevent
        # cross-tenant references from being persisted on the upload record.
        company_id = request.user.company_id

        def _fk(field, model_class, extra_filter=None):
            raw = request.data.get(field)
            try:
                pk = int(raw) if raw else None
            except (TypeError, ValueError):
                pk = None
            if pk is None:
                return None
            qs = model_class.objects.filter(pk=pk)
            if extra_filter:
                qs = qs.filter(**extra_filter)
            if not qs.exists():
                return None
            return pk

        from apps.tg.models import Asset, Device, Project as TGProject

        device_id = _fk("device", Device, {"project__company_id": company_id})
        asset_id = _fk("asset", Asset, {"project__company_id": company_id})
        project_id = _fk("project", TGProject, {"company_id": company_id})

        # Create the record first so we can save the file
        obj = UploadedTelemetryFile.objects.create(
            company_id=request.user.company_id,
            uploaded_by=request.user,
            original_filename=original_name,
            file=uploaded,
            device_id=device_id,
            asset_id=asset_id,
            project_id=project_id,
            parse_status="pending",
            analysis_status="pending",
        )

        # Parse
        obj.file.seek(0)
        parse_result = parse_csv_file(obj.file)

        if not parse_result["ok"]:
            obj.parse_status = "error"
            obj.parse_notes = parse_result["error"] or "Parse failed."
            obj.analysis_status = "failed"
            obj.save(update_fields=["parse_status", "parse_notes", "analysis_status"])
            ser = self.get_serializer(obj, context={"request": request})
            return Response(ser.data, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

        obj.parse_status = "ok"
        obj.parse_notes = parse_result.get("parse_notes", "")
        obj.row_count = parse_result["row_count"]
        obj.column_names = parse_result["column_names"]
        obj.analysis_status = "running"
        obj.save(update_fields=[
            "parse_status", "parse_notes", "row_count", "column_names", "analysis_status"
        ])

        # Enqueue AI analysis as a background task so the upload response is fast.
        # Clients poll GET /api/telemetry-uploads/{id}/ until analysis_status != "running".
        from apps.tg.tasks import analyze_csv_upload_task
        analyze_csv_upload_task.delay(obj.id)

        ser = self.get_serializer(obj, context={"request": request})
        return Response(ser.data, status=status.HTTP_202_ACCEPTED)

    @action(detail=True, methods=["post"])
    def reanalyze(self, request, pk=None):
        obj = self.get_object()
        if obj.parse_status != "ok":
            return Response(
                {"detail": "Cannot re-analyze: original parse failed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        obj.file.seek(0)
        parse_result = parse_csv_file(obj.file)
        if not parse_result["ok"]:
            return Response({"detail": parse_result["error"]}, status=status.HTTP_400_BAD_REQUEST)

        # Atomic conditional update: only enqueue if not already running.
        # This prevents duplicate AI jobs from concurrent reanalyze requests.
        updated = UploadedTelemetryFile.objects.filter(
            pk=obj.pk,
            analysis_status__in=["ready", "failed"],
        ).update(analysis_status="running")
        if not updated:
            return Response({"status": "running"}, status=status.HTTP_202_ACCEPTED)

        from apps.tg.tasks import analyze_csv_upload_task
        analyze_csv_upload_task.delay(obj.id)

        ser = self.get_serializer(obj, context={"request": request})
        return Response(ser.data, status=status.HTTP_202_ACCEPTED)
