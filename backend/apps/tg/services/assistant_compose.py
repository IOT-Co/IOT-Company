"""
Rule-based answer composition for the monitoring assistant (grounded, no hallucination).
"""
from __future__ import annotations

from apps.tg.services.assistant_retrieval import AssistantContext


def compose_answer(question: str, ctx: AssistantContext) -> tuple[str, list[dict]]:
    q = question.lower().strip()
    citations: list[dict] = []

    if not ctx.project_names:
        return (
            "Insufficient data: no projects are visible in your account scope.",
            [{"label": "Projects", "href_path": "/dashboard/projects"}],
        )

    citations.append({"label": "Alerts", "href_path": "/dashboard/alerts"})
    citations.append({"label": "Projects", "href_path": "/dashboard/projects"})

    if "alert" in q or "alarm" in q:
        titles = "; ".join(ctx.recent_alert_titles[:3]) if ctx.recent_alert_titles else "none listed"
        body = (
            f"There are {ctx.open_alert_count} open or acknowledged alerts in the selected scope. "
            f"Recent titles include: {titles}. Review the alert desk for status and acknowledgement."
        )
        return body, citations

    if "unusual" in q or "anomal" in q:
        citations.append({"label": "Data explorer", "href_path": "/dashboard/data"})
        return (
            f"Open anomaly events in scope: {ctx.anomaly_open_count}. "
            "Use the data explorer to correlate readings with flagged periods.",
            citations,
        )

    if "risk" in q or "predict" in q or "trend" in q or "outlook" in q:
        citations.append({"label": "Dashboard", "href_path": "/dashboard"})
        return (
            f"Recorded trend outlooks flagged as at-risk: {ctx.at_risk_predictions}. "
            "These are projected estimates from recent linear trends, not certainties.",
            citations,
        )

    if "device" in q and ("attention" in q or "health" in q or "which" in q):
        return (
            f"Devices in scope: {ctx.device_count}. Prioritize items with open alerts or low battery "
            "from the devices list and live telemetry views.",
            citations + [{"label": "Devices", "href_path": "/dashboard/devices"}],
        )

    if "summary" in q or "overview" in q or "week" in q:
        if ctx.last_summary_snippet:
            return (
                f"Latest stored summary excerpt: {ctx.last_summary_snippet}",
                citations + [{"label": "Reports", "href_path": "/dashboard/reports"}],
            )
        return (
            "No stored monitoring summary found for this scope yet. Generate one from the reports area.",
            citations + [{"label": "Reports", "href_path": "/dashboard/reports"}],
        )

    if "project" in q and ("status" in q or "what" in q):
        plist = ", ".join(f"{n} (id {i})" for i, n in ctx.project_names[:8])
        return (
            f"Projects in scope: {plist}.",
            citations,
        )

    return (
        "I can summarize alerts, anomalies, risk outlooks, device counts, and stored summaries for your scope. "
        f"Current snapshot: {ctx.open_alert_count} open alerts, {ctx.anomaly_open_count} open anomalies, "
        f"{ctx.device_count} devices, {ctx.at_risk_predictions} at-risk projections.",
        citations,
    )
