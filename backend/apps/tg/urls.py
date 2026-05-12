from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from . import views, views_ai, views_health

router = DefaultRouter()
router.register(r"companies", views.CompanyViewSet, basename="company")
router.register(r"projects", views.ProjectViewSet, basename="project")
router.register(r"assets", views.AssetViewSet, basename="asset")
router.register(r"devices", views.DeviceViewSet, basename="device")
router.register(r"device-types", views.DeviceTypeViewSet, basename="devicetype")
router.register(r"readings", views.TelemetryReadingViewSet, basename="reading")
router.register(r"thresholds", views.ThresholdRuleViewSet, basename="threshold")
router.register(r"alerts", views.AlertViewSet, basename="alert")
router.register(r"alert-comments", views.AlertCommentViewSet, basename="alertcomment")
router.register(r"notes", views.MonitoringNoteViewSet, basename="note")
router.register(r"reports", views.ReportViewSet, basename="report")
router.register(r"export-jobs", views.ExportJobViewSet, basename="exportjob")
router.register(r"anomalies", views.AnomalyEventViewSet, basename="anomaly")
router.register(r"predictions", views.PredictiveInsightViewSet, basename="prediction")
router.register(r"summaries", views.MonitoringSummaryViewSet, basename="summary")
router.register(r"audit-logs", views.AuditLogViewSet, basename="auditlog")
router.register(r"scheduled-reports", views.ScheduledReportViewSet, basename="scheduledreport")
router.register(r"webhooks", views.OutgoingWebhookViewSet, basename="webhook")
router.register(r"notification-channels", views.NotificationChannelViewSet, basename="notificationchannel")
router.register(r"device-commands", views.DeviceCommandViewSet, basename="devicecommand")
router.register(r"retention-policies", views.DataRetentionPolicyViewSet, basename="retentionpolicy")
router.register(r"telemetry-uploads", views.TelemetryUploadViewSet, basename="telemetryupload")

urlpatterns = [
    path("health/", views_health.health_liveness, name="api-health"),
    path("ready/", views_health.health_readiness, name="api-ready"),
    path("auth/signup/", views.SignupView.as_view(), name="auth-signup"),
    path("auth/login/", views.LoginView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", views.MeView.as_view(), name="auth-me"),
    path("auth/change-password/", views.change_password_view, name="auth-change-password"),
    path("company/users/", views.CompanyUsersView.as_view(), name="company-users"),
    path("iot/enroll/", views.device_enroll, name="iot-enroll"),
    path("iot/ingest/push/", views.iot_ingest_push, name="iot-ingest-push"),
    path("iot/ingest/bridge/", views.iot_ingest_bridge, name="iot-ingest-bridge"),
    path(
        "iot/ingest/preview-normalize/",
        views.ingest_normalize_preview,
        name="iot-ingest-preview-normalize",
    ),
    path("iot/ingest/<slug:vendor>/", views.iot_ingest, name="iot-ingest-vendor"),
    path("iot/ingest/", views.iot_ingest, name="iot-ingest"),
    path("ingest/", views.universal_ingest, name="universal-ingest"),
    path("readings/export/", views.readings_export, name="readings-export"),
    path("readings/aggregate/", views.readings_aggregate, name="readings-aggregate"),
    path("iot/commands/poll/", views.device_poll_commands, name="iot-commands-poll"),
    path("iot/commands/result/", views.device_command_result, name="iot-commands-result"),
    path("billing/plan/", views.BillingPlanView.as_view(), name="billing-plan"),
    path(
        "billing/stripe-webhook/",
        views.stripe_billing_webhook,
        name="billing-stripe-webhook",
    ),
    path("assistant/query/", views.AssistantQueryView.as_view(), name="assistant-query"),
    path(
        "ai/summaries/generate/",
        views_ai.AiSummaryGenerateView.as_view(),
        name="ai-summary-generate",
    ),
    path(
        "ai/alerts/<int:pk>/explain/",
        views_ai.AiAlertExplainView.as_view(),
        name="ai-alert-explain",
    ),
    path(
        "ai/reports/draft/",
        views_ai.AiReportDraftView.as_view(),
        name="ai-report-draft",
    ),
    path(
        "ai/assistant/query/",
        views_ai.AiAssistantQueryView.as_view(),
        name="ai-assistant-query",
    ),
    path("ai/analyze/", views_ai.AiAnalyzeReadingsView.as_view(), name="ai-analyze-readings"),
    path("ai/analyze-structured/", views_ai.AiAnalyzeStructuredView.as_view(), name="ai-analyze-structured"),
    path("export/csv/", views.export_csv_readings, name="export-csv"),
    path("export/report/", views.export_report_meta, name="export-report-meta"),
    path("onboarding/status/", views.onboarding_status_view, name="onboarding-status"),
    path("onboarding/seed-sample/", views.onboarding_seed_sample_view, name="onboarding-seed-sample"),
    path("dashboard/insights/", views.dashboard_insights_view, name="dashboard-insights"),
    # Invitations
    path("auth/invite/", views.InviteView.as_view(), name="auth-invite"),
    path("auth/accept-invite/", views.AcceptInviteView.as_view(), name="auth-accept-invite"),
    # Password reset
    path("auth/password-reset/request/", views.PasswordResetRequestView.as_view(), name="auth-pwreset-request"),
    path("auth/password-reset/confirm/", views.PasswordResetConfirmView.as_view(), name="auth-pwreset-confirm"),
    # Email verification
    path("auth/verify-email/", views.VerifyEmailView.as_view(), name="auth-verify-email"),
    # Stripe Customer Portal
    path("billing/portal-session/", views.StripePortalSessionView.as_view(), name="billing-portal-session"),
    path("", include(router.urls)),
]
