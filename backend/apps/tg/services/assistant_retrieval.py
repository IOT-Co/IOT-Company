"""
Scoped data retrieval for the dashboard assistant (no LLM).
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from apps.tg.models import User


@dataclass
class AssistantContext:
    project_names: list[tuple[int, str]]
    open_alert_count: int
    recent_alert_titles: list[str]
    anomaly_open_count: int
    device_count: int
    at_risk_predictions: int
    last_summary_snippet: str | None


def build_assistant_context(user: User, project_id: int | None) -> AssistantContext:
    from apps.tg.models import Alert, AnomalyEvent, MonitoringSummary, PredictiveInsight, Project

    cid = user.company_id
    pq = Project.objects.all()
    if cid and not user.is_superuser:
        pq = pq.filter(company_id=cid)
    if project_id:
        pq = pq.filter(pk=project_id)
    project_names = list(pq.values_list("id", "name")[:50])

    aq = Alert.objects.filter(status__in=("new", "acknowledged"))
    if cid and not user.is_superuser:
        aq = aq.filter(company_id=cid)
    if project_id:
        aq = aq.filter(project_id=project_id)
    open_alert_count = aq.count()
    recent_alert_titles = list(aq.order_by("-created_at").values_list("title", flat=True)[:5])

    anq = AnomalyEvent.objects.filter(status="open")
    if project_id:
        anq = anq.filter(project_id=project_id)
    elif cid and not user.is_superuser:
        anq = anq.filter(project__company_id=cid)
    anomaly_open_count = anq.count()

    from apps.tg.models import Device

    dq = Device.objects.all()
    if cid and not user.is_superuser:
        dq = dq.filter(project__company_id=cid)
    if project_id:
        dq = dq.filter(project_id=project_id)
    device_count = dq.count()

    prq = PredictiveInsight.objects.filter(risk_level="at_risk")
    if project_id:
        prq = prq.filter(project_id=project_id)
    elif cid and not user.is_superuser:
        prq = prq.filter(project__company_id=cid)
    at_risk_predictions = prq.count()

    sq = MonitoringSummary.objects.order_by("-created_at")
    if project_id:
        sq = sq.filter(project_id=project_id)
    elif cid and not user.is_superuser:
        sq = sq.filter(project__company_id=cid)
    last = sq.first()
    snippet = (last.generated_text[:400] + "…") if last and len(last.generated_text) > 400 else (last.generated_text if last else None)

    return AssistantContext(
        project_names=project_names,
        open_alert_count=open_alert_count,
        recent_alert_titles=list(recent_alert_titles),
        anomaly_open_count=anomaly_open_count,
        device_count=device_count,
        at_risk_predictions=at_risk_predictions,
        last_summary_snippet=snippet,
    )
