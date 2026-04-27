"""
OpenAI-backed HTTP endpoints under /api/ai/ — keys and upstream calls stay on the server.
"""
from __future__ import annotations

import json

from django.conf import settings
from rest_framework import status
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.tg.models import Alert, AssistantQueryLog, Device, MonitoringSummary, Project
from apps.tg.permissions import IsCompanyViewerReadOnly
from apps.tg.serializers import AssistantQuerySerializer
from apps.tg.serializers_ai import AiReportDraftSerializer, AiSummaryGenerateSerializer
from apps.tg.services.ai_alert_service import generate_alert_explanation
from apps.tg.services.ai_assistant_service import answer_assistant_question
from apps.tg.services.ai_readings_analyze import analyze_recent_readings
from apps.tg.services.ai_telemetry_structured import analyze_telemetry_structured
from apps.tg.services.ai_report_service import generate_report_draft
from apps.tg.services.ai_summary_service import generate_monitoring_summary, parse_period_dates


def _feature_enabled(name: str) -> bool:
    """Return True if the feature flag is on (default True when not set)."""
    return getattr(settings, "FEATURES", {}).get(name, True)


def _feature_disabled_response(name: str) -> Response:
    return Response(
        {"detail": f"The '{name}' feature is not enabled on this deployment."},
        status=status.HTTP_503_SERVICE_UNAVAILABLE,
    )


def _scoped_project(user, project: Project) -> None:
    cid = user.company_id
    if project is None:
        raise PermissionDenied()
    if user.is_superuser or getattr(user, "is_staff", False):
        return
    if cid and project.company_id != cid:
        raise PermissionDenied()


def _log_ai(
    *,
    user,
    project,
    question: str,
    answer: str,
    feature: str,
    llm_model: str = "",
    usage: dict | None = None,
    had_error: bool = False,
):
    pt = usage.get("prompt_tokens") if usage else None
    ct = usage.get("completion_tokens") if usage else None
    AssistantQueryLog.objects.create(
        user=user,
        project=project,
        question=question[:4000],
        answer=answer[:16000],
        llm_model=(llm_model or "")[:64],
        prompt_tokens=pt,
        completion_tokens=ct,
        feature=feature[:32],
        had_error=had_error,
    )


def process_assistant_query(request) -> Response:
    """Shared handler for POST /api/assistant/query/ and POST /api/ai/assistant/query/."""
    if not _feature_enabled("ai_assistant"):
        return _feature_disabled_response("ai_assistant")
    ser = AssistantQuerySerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    project = ser.validated_data.get("project")
    question = ser.validated_data["question"]
    cid = request.user.company_id
    if project and cid and not request.user.is_superuser and project.company_id != cid:
        raise PermissionDenied()

    result = answer_assistant_question(request.user, project, question)
    usage = result.get("usage") or {}
    model = result.get("model") or ""
    err = result.get("fallback_reason")

    _log_ai(
        user=request.user,
        project=project,
        question=question,
        answer=result["answer"],
        feature="assistant",
        llm_model=model or "",
        usage=usage if result.get("had_llm") else None,
        had_error=not result.get("had_llm", False),
    )

    body = {
        "answer": result["answer"],
        "citations": result.get("citations") or [],
        "model": model or None,
        "context_scope": result.get("context_scope"),
    }
    if err and not result.get("had_llm"):
        body["note"] = "Rule-based fallback (LLM unavailable or error)."
    return Response(body)


class AiAssistantQueryView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        return process_assistant_query(request)


class AiSummaryGenerateView(APIView):
    """Viewers may generate text-only summaries; persisting requires engineer/owner (not viewer)."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not _feature_enabled("ai_summaries"):
            return _feature_disabled_response("ai_summaries")
        ser = AiSummaryGenerateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data
        project = data["project"]
        _scoped_project(request.user, project)

        persist = data.get("persist") or False
        if persist and getattr(request.user, "role", None) == "viewer":
            raise PermissionDenied()

        period_start, period_end = parse_period_dates(data["start_date"], data["end_date"])
        out = generate_monitoring_summary(
            scope=data["scope"],
            project=project,
            asset=data.get("asset"),
            device=data.get("device"),
            period_start=period_start,
            period_end=period_end,
            user=request.user,
        )

        qdesc = (
            f"[ai_summary] scope={data['scope']} project={project.id} "
            f"{data['start_date']}..{data['end_date']}"
        )
        _log_ai(
            user=request.user,
            project=project,
            question=qdesc,
            answer=(out.get("summary") or out.get("error") or "")[:16000],
            feature="summary",
            llm_model=out.get("model") or "",
            had_error=bool(out.get("error")),
        )

        if persist and out.get("summary"):
            MonitoringSummary.objects.create(
                project=project,
                asset=data.get("asset"),
                device=data.get("device"),
                period_start=period_start,
                period_end=period_end,
                summary_type=data["scope"],
                generated_text=out["summary"],
                created_by_system=True,
            )

        if out.get("error"):
            return Response(
                {
                    "summary": None,
                    "model": out.get("model"),
                    "error": out["error"],
                    "persisted": False,
                },
                status=status.HTTP_200_OK,
            )
        return Response(
            {
                "summary": out["summary"],
                "model": out["model"],
                "error": None,
                "persisted": bool(persist and out.get("summary")),
            }
        )


class AiAlertExplainView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk: int):
        if not _feature_enabled("ai_alert_explain"):
            return _feature_disabled_response("ai_alert_explain")
        try:
            alert = Alert.objects.select_related(
                "project",
                "asset",
                "device",
                "company",
                "smart_metadata",
            ).get(pk=pk)
        except Alert.DoesNotExist as e:
            raise NotFound() from e

        cid = request.user.company_id
        if cid and not request.user.is_superuser and alert.company_id != cid:
            raise PermissionDenied()

        out = generate_alert_explanation(alert, user_id=request.user.id)
        qdesc = f"[ai_alert_explain] alert_id={pk}"
        _log_ai(
            user=request.user,
            project=alert.project,
            question=qdesc,
            answer=(out.get("explanation") or out.get("error") or "")[:16000],
            feature="alert_explain",
            llm_model=out.get("model") or "",
            had_error=bool(out.get("error")),
        )

        if out.get("error"):
            return Response(
                {
                    "explanation": None,
                    "model": out.get("model"),
                    "error": out["error"],
                }
            )
        return Response(
            {
                "explanation": out["explanation"],
                "model": out["model"],
                "error": None,
                "cached": out.get("cached", False),
            }
        )


class AiReportDraftView(APIView):
    permission_classes = [IsAuthenticated, IsCompanyViewerReadOnly]

    def post(self, request):
        if not _feature_enabled("ai_report_draft"):
            return _feature_disabled_response("ai_report_draft")
        if getattr(request.user, "role", None) == "viewer":
            raise PermissionDenied()
        ser = AiReportDraftSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        project = d["project"]
        _scoped_project(request.user, project)

        draft = generate_report_draft(
            project,
            d.get("date_from"),
            d.get("date_to"),
            d.get("asset_id"),
            d.get("device_id"),
            use_premium_model=d.get("use_premium_model") or False,
            user_id=request.user.id,
        )

        qdesc = f"[ai_report_draft] project={project.id}"
        err = draft.get("error")
        answer_blob = draft.get("executive_summary", "") + "\n" + str(draft.get("notable_observations"))
        _log_ai(
            user=request.user,
            project=project,
            question=qdesc,
            answer=answer_blob[:16000],
            feature="report_draft",
            llm_model=draft.get("model") or "",
            had_error=bool(err),
        )

        if err:
            return Response(
                {
                    "executive_summary": "",
                    "notable_observations": [],
                    "alerts_and_deviations": "",
                    "operational_concerns": [],
                    "recommended_follow_up": [],
                    "model": draft.get("model"),
                    "error": err,
                }
            )
        return Response({k: v for k, v in draft.items() if k != "error"} | {"error": None})


class AiAnalyzeReadingsView(APIView):
    """
    POST /api/ai/analyze/ — last N readings for a device; anomaly-style narrative via OpenAI.
    Body: ``device_id`` (int), optional ``limit`` (default 50, max 200).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not _feature_enabled("ai_analyze"):
            return _feature_disabled_response("ai_analyze")
        raw_id = request.data.get("device_id")
        try:
            did = int(raw_id)
        except (TypeError, ValueError):
            return Response(
                {"detail": "device_id is required (integer primary key)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            device = Device.objects.select_related("project", "device_type").get(pk=did)
        except Device.DoesNotExist as e:
            raise NotFound() from e
        cid = request.user.company_id
        if cid and not request.user.is_superuser and device.project.company_id != cid:
            raise PermissionDenied()
        lim = request.data.get("limit", 50)
        try:
            lim_int = int(lim)
        except (TypeError, ValueError):
            lim_int = 50
        out = analyze_recent_readings(device=device, user=request.user, limit=lim_int)
        qdesc = f"[ai_analyze] device_id={did} limit={lim_int}"
        analysis_val = out.get("analysis") or out.get("error") or ""
        if not isinstance(analysis_val, str):
            import json as _json
            analysis_val = _json.dumps(analysis_val, default=str)
        _log_ai(
            user=request.user,
            project=device.project,
            question=qdesc,
            answer=analysis_val[:16000],
            feature="analyze",
            llm_model=out.get("model") or "",
            had_error=bool(out.get("error")),
        )
        return Response(out)


class AiAnalyzeStructuredView(APIView):
    """
    POST /api/ai/analyze-structured/ — structured JSON analysis (statistics, anomalies,
    alerts, trends, recommendations) over recent device telemetry via OpenAI.
    Body: device_id (int), optional limit (default 100, max 200), optional measurement_key.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not _feature_enabled("ai_analyze"):
            return _feature_disabled_response("ai_analyze")
        raw_id = request.data.get("device_id")
        try:
            did = int(raw_id)
        except (TypeError, ValueError):
            return Response(
                {"detail": "device_id is required (integer primary key)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            device = Device.objects.select_related("project", "device_type").get(pk=did)
        except Device.DoesNotExist as e:
            raise NotFound() from e
        cid = request.user.company_id
        if cid and not request.user.is_superuser and device.project.company_id != cid:
            raise PermissionDenied()

        lim = request.data.get("limit", 100)
        try:
            lim_int = int(lim)
        except (TypeError, ValueError):
            lim_int = 100
        measurement_key = request.data.get("measurement_key") or None
        if measurement_key and len(measurement_key) > 64:
            return Response(
                {"detail": "measurement_key must be 64 characters or fewer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        out = analyze_telemetry_structured(
            device=device,
            user=request.user,
            limit=lim_int,
            measurement_key=measurement_key,
        )

        qdesc = f"[ai_analyze_structured] device_id={did} limit={lim_int} key={measurement_key}"
        answer_blob = json.dumps(
            {k: out[k] for k in ("summary", "anomalies", "alerts") if k in out},
            default=str,
        )
        _log_ai(
            user=request.user,
            project=device.project,
            question=qdesc,
            answer=answer_blob[:16000],
            feature="readings_analyze_structured",
            llm_model=out.get("model") or "",
            had_error=bool(out.get("error")),
        )
        return Response(out)
