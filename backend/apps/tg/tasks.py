"""Celery tasks: async Excel export and report generation."""

from __future__ import annotations

import io
import logging
from datetime import timezone as dt_timezone

import pandas as pd
from celery import shared_task
from celery.exceptions import MaxRetriesExceededError
from django.core.files.base import ContentFile
from django.db.models import Count, Q
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from reportlab.lib.pagesizes import letter

from apps.tg.models import (
    Alert,
    AnomalyEvent,
    Device,
    MonitoringNote,
    MonitoringSummary,
    PredictiveInsight,
    Report,
    TelemetryReading,
)
from apps.tg.services.report_pdf import (
    BrandedReportCanvas,
    draw_string_safe,
    draw_wrapped_block,
    footer_lines_from_params,
    get_pdf_font_names,
    resolve_document_title,
)

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def process_export_job(self, job_id: int):
    from apps.tg.models import ExportJob as EJ

    try:
        job = EJ.objects.select_related("user").get(pk=job_id)
    except EJ.DoesNotExist:
        return

    job.status = "processing"
    job.save(update_fields=["status"])

    try:
        f = job.filters or {}
        project_id = f.get("project_id")
        device_id = f.get("device_id")
        asset_id = f.get("asset_id")
        device_type_id = f.get("device_type_id")
        date_from = f.get("date_from")
        date_to = f.get("date_to")
        if isinstance(date_from, str):
            date_from = parse_datetime(date_from)
        if isinstance(date_to, str):
            date_to = parse_datetime(date_to)

        qs = TelemetryReading.objects.select_related(
            "device", "device__device_type", "device__project", "device__asset"
        ).order_by("-timestamp")
        if project_id:
            qs = qs.filter(device__project_id=project_id)
        if device_id:
            qs = qs.filter(device_id=device_id)
        if asset_id:
            qs = qs.filter(device__asset_id=asset_id)
        if device_type_id:
            qs = qs.filter(device__device_type_id=device_type_id)
        if date_from:
            qs = qs.filter(timestamp__gte=date_from)
        if date_to:
            qs = qs.filter(timestamp__lte=date_to)

        # Company scope
        if job.user.company_id:
            qs = qs.filter(device__project__company_id=job.user.company_id)

        rows = []
        for r in qs[:100_000]:
            for key, val in (r.measurements or {}).items():
                rows.append(
                    {
                        "timestamp": r.timestamp.isoformat(),
                        "device_serial": r.device.serial_number,
                        "device_type": r.device.device_type.slug,
                        "asset": r.device.asset.name if r.device.asset else "",
                        "measurement_key": key,
                        "value": val,
                        "battery": r.battery,
                        "signal_strength": r.signal_strength,
                    }
                )

        df_readings = pd.DataFrame(rows)
        if df_readings.empty:
            df_readings = pd.DataFrame(
                columns=[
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

        # Summary sheet
        summary = {
            "export_date": timezone.now().isoformat(),
            "reading_rows": len(rows),
            "filters": str(f),
        }
        df_summary = pd.DataFrame([summary])

        buf = io.BytesIO()
        if job.export_type == "xlsx":
            with pd.ExcelWriter(buf, engine="openpyxl") as writer:
                df_summary.to_excel(writer, sheet_name="Summary", index=False)
                df_readings.to_excel(writer, sheet_name="Readings", index=False)
                alert_qs = Alert.objects.all()
                if job.user.company_id:
                    alert_qs = alert_qs.filter(company_id=job.user.company_id)
                if project_id:
                    alert_qs = alert_qs.filter(project_id=project_id)
                alerts_df = pd.DataFrame(
                    list(
                        alert_qs.values(
                            "created_at",
                            "severity",
                            "title",
                            "measurement_key",
                            "actual_value",
                            "threshold_value",
                            "status",
                        )[:5000]
                    )
                )
                alerts_df.to_excel(writer, sheet_name="Alerts", index=False)

                ano_qs = AnomalyEvent.objects.select_related("device")
                if job.user.company_id:
                    ano_qs = ano_qs.filter(project__company_id=job.user.company_id)
                if project_id:
                    ano_qs = ano_qs.filter(project_id=project_id)
                if device_id:
                    ano_qs = ano_qs.filter(device_id=device_id)
                if date_from:
                    ano_qs = ano_qs.filter(detected_at__gte=date_from)
                if date_to:
                    ano_qs = ano_qs.filter(detected_at__lte=date_to)
                ano_df = pd.DataFrame(
                    list(
                        ano_qs.values(
                            "detected_at",
                            "device_id",
                            "measurement_key",
                            "anomaly_type",
                            "severity",
                            "confidence_score",
                            "summary",
                            "status",
                        )[:5000]
                    )
                )
                ano_df.to_excel(writer, sheet_name="Anomalies", index=False)

                pred_qs = PredictiveInsight.objects.all()
                if job.user.company_id:
                    pred_qs = pred_qs.filter(project__company_id=job.user.company_id)
                if project_id:
                    pred_qs = pred_qs.filter(project_id=project_id)
                if device_id:
                    pred_qs = pred_qs.filter(device_id=device_id)
                if date_from:
                    pred_qs = pred_qs.filter(generated_at__gte=date_from)
                if date_to:
                    pred_qs = pred_qs.filter(generated_at__lte=date_to)
                pred_df = pd.DataFrame(
                    list(
                        pred_qs.values(
                            "generated_at",
                            "device_id",
                            "measurement_key",
                            "forecast_horizon",
                            "risk_level",
                            "current_value",
                            "projected_value",
                            "projected_threshold",
                            "explanation",
                        )[:5000]
                    )
                )
                pred_df.to_excel(writer, sheet_name="Predictions", index=False)

                note_qs = MonitoringNote.objects.all()
                if job.user.company_id:
                    note_qs = note_qs.filter(
                        Q(project__company_id=job.user.company_id)
                        | Q(asset__project__company_id=job.user.company_id)
                    ).distinct()
                if project_id:
                    note_qs = note_qs.filter(project_id=project_id)
                notes_df = pd.DataFrame(
                    list(
                        note_qs.values("created_at", "author_id", "body")[:2000]
                    )
                )
                notes_df.to_excel(writer, sheet_name="Notes", index=False)

                sum_qs = MonitoringSummary.objects.all()
                if job.user.company_id:
                    sum_qs = sum_qs.filter(project__company_id=job.user.company_id)
                if project_id:
                    sum_qs = sum_qs.filter(project_id=project_id)
                sum_df = pd.DataFrame(
                    list(
                        sum_qs.values(
                            "created_at",
                            "summary_type",
                            "period_start",
                            "period_end",
                            "generated_text",
                        )[:500]
                    )
                )
                sum_df.to_excel(writer, sheet_name="Summaries", index=False)
            buf.seek(0)
            name = f"export_{job_id}.xlsx"
            job.output_file.save(name, ContentFile(buf.read()), save=False)
        else:
            csv_buf = io.StringIO()
            df_readings.to_csv(csv_buf, index=False)
            job.output_file.save(
                f"export_{job_id}.csv",
                ContentFile(csv_buf.getvalue().encode()),
                save=False,
            )

        job.status = "ready"
        job.save(update_fields=["status", "output_file"])
    except Exception as exc:
        logger.error("process_export_job failed job_id=%s attempt=%s: %s", job_id, self.request.retries, exc)
        try:
            raise self.retry(exc=exc) from exc
        except MaxRetriesExceededError:
            logger.error(
                "process_export_job permanently failed job_id=%s user_id=%s: %s",
                job_id,
                getattr(job, "user_id", None),
                exc,
            )
            job.status = "failed"
            job.error_message = str(exc)[:2000]
            job.save(update_fields=["status", "error_message"])


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def generate_report_task(self, report_id: int):
    try:
        report = Report.objects.select_related(
            "project", "generated_by", "project__company"
        ).get(pk=report_id)
    except Report.DoesNotExist:
        return

    report.status = "pending"
    report.save(update_fields=["status"])

    try:
        project = report.project
        params = report.parameters or {}
        date_from = params.get("date_from")
        date_to = params.get("date_to")
        if isinstance(date_from, str):
            date_from = parse_datetime(date_from)
        if isinstance(date_to, str):
            date_to = parse_datetime(date_to)

        devices = Device.objects.filter(project=project)
        aid = params.get("asset_id")
        did = params.get("device_id")
        if aid:
            devices = devices.filter(asset_id=aid)
        if did:
            devices = devices.filter(id=did)

        readings = TelemetryReading.objects.filter(device__in=devices)
        if date_from:
            readings = readings.filter(timestamp__gte=date_from)
        if date_to:
            readings = readings.filter(timestamp__lte=date_to)

        stats = readings.aggregate(cnt=Count("id"))
        alert_qs = Alert.objects.filter(project=project)
        if aid:
            alert_qs = alert_qs.filter(asset_id=aid)
        if did:
            alert_qs = alert_qs.filter(device_id=did)
        if date_from:
            alert_qs = alert_qs.filter(created_at__gte=date_from)
        if date_to:
            alert_qs = alert_qs.filter(created_at__lte=date_to)

        an_qs = AnomalyEvent.objects.filter(project=project)
        pr_qs = PredictiveInsight.objects.filter(project=project)
        if did:
            an_qs = an_qs.filter(device_id=did)
            pr_qs = pr_qs.filter(device_id=did)
        if aid:
            an_qs = an_qs.filter(asset_id=aid)
            pr_qs = pr_qs.filter(asset_id=aid)
        if date_from:
            an_qs = an_qs.filter(detected_at__gte=date_from)
            pr_qs = pr_qs.filter(generated_at__gte=date_from)
        if date_to:
            an_qs = an_qs.filter(detected_at__lte=date_to)
            pr_qs = pr_qs.filter(generated_at__lte=date_to)
        an_n = an_qs.count()
        pr_at_risk = pr_qs.filter(risk_level="at_risk").count()

        rtype = (report.report_type or "monitoring_summary").strip()
        titles = {
            "monitoring_summary": "TESTOGAUGE — Monitoring summary report",
            "alert_history": "TESTOGAUGE — Alert history report",
            "device_health_report": "TESTOGAUGE — Device health report",
            "weekly_monitoring_summary": "TESTOGAUGE — Weekly monitoring summary",
            "monthly_monitoring_summary": "TESTOGAUGE — Monthly monitoring summary",
            "data_export_summary": "TESTOGAUGE — Data coverage summary",
        }
        doc_title = resolve_document_title(rtype, titles, params)

        company_name = ""
        try:
            co = getattr(project, "company", None)
            if co is not None:
                company_name = (co.name or "").strip()
        except Exception:
            company_name = ""

        font_r, font_b = get_pdf_font_names()
        footer_text_lines = footer_lines_from_params(params, company_name)

        pdf_buf = io.BytesIO()
        width, height = letter
        page_top = 50
        page_bottom = 72
        x0 = 50

        c = BrandedReportCanvas(
            pdf_buf,
            pagesize=letter,
            footer_lines=footer_text_lines,
            font_regular=font_r,
        )

        y = height - page_top

        def paginate_if_needed(min_y: float) -> None:
            nonlocal y
            if y < page_bottom + min_y:
                c.showPage()
                y = height - page_top

        draw_string_safe(c, x0, y, doc_title, font_b, 14)
        y -= 28
        draw_string_safe(c, x0, y, f"Project: {project.name}", font_r, 11)
        y -= 18
        draw_string_safe(c, x0, y, f"Site / location: {project.location or '—'}", font_r, 11)
        y -= 18
        subtitle = params.get("pdf_subtitle")
        if isinstance(subtitle, str) and subtitle.strip():
            draw_string_safe(c, x0, y, subtitle.strip()[:500], font_r, 10)
            y -= 16
        if company_name:
            draw_string_safe(c, x0, y, f"Client organization: {company_name}", font_r, 10)
            y -= 16
        if date_from and date_to:
            draw_string_safe(
                c,
                x0,
                y,
                f"Reporting period: {date_from.isoformat()[:10]} to {date_to.isoformat()[:10]}",
                font_r,
                11,
            )
            y -= 18
        gen_ts = timezone.now().astimezone(dt_timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        draw_string_safe(c, x0, y, f"Document generated: {gen_ts}", font_r, 11)
        y -= 18
        draw_string_safe(
            c,
            x0,
            y,
            f"Devices in scope: {devices.count()} | Readings in range: {stats['cnt']}",
            font_r,
            11,
        )
        y -= 18
        draw_string_safe(c, x0, y, f"Alerts in range: {alert_qs.count()}", font_r, 11)
        y -= 18
        draw_string_safe(
            c,
            x0,
            y,
            f"Anomaly events in range: {an_n} | At-risk trend outlooks: {pr_at_risk}",
            font_r,
            11,
        )
        y -= 22

        if rtype == "alert_history":
            draw_string_safe(c, x0, y, "Alerts (most recent first, max 50)", font_b, 11)
            y -= 16
            for al in alert_qs.order_by("-created_at")[:50]:
                line = f"{al.created_at.isoformat()[:19]} | {al.severity} | {al.status} | {al.title[:80]}"
                paginate_if_needed(12)
                draw_string_safe(c, x0, y, line[:110], font_r, 8)
                y -= 11
            y -= 8

        if rtype == "device_health_report":
            from apps.tg.services.device_health import compute_device_health

            draw_string_safe(c, x0, y, "Device health snapshot", font_b, 11)
            y -= 16
            for dev in devices.order_by("serial_number")[:80]:
                h = compute_device_health(dev)
                line = f"{dev.serial_number} | {h['state']} | bat={dev.battery} sig={dev.signal_strength}"
                paginate_if_needed(12)
                draw_string_safe(c, x0, y, line[:115], font_r, 8)
                y -= 11
            y -= 8

        if params.get("include_ai_summary"):
            sum_q = MonitoringSummary.objects.filter(project=project).order_by("-created_at").first()
            if sum_q and sum_q.generated_text:
                draw_string_safe(c, x0, y, "Monitoring narrative (stored summary)", font_b, 11)
                y -= 16
                y = draw_wrapped_block(
                    c,
                    sum_q.generated_text,
                    x0,
                    y,
                    font_name=font_r,
                    font_size=8,
                    leading=10,
                    max_chars=95,
                    page_height=height,
                    bottom_margin=page_bottom,
                    top_margin=page_top,
                )
                y -= 6

        summary_types = (
            "monitoring_summary",
            "weekly_monitoring_summary",
            "monthly_monitoring_summary",
            "data_export_summary",
        )
        if rtype in summary_types and date_from and date_to:
            from apps.tg.services.summary_builder import build_project_summary_text

            st = "weekly" if "weekly" in rtype else "monthly" if "monthly" in rtype else "project"
            try:
                blurb = build_project_summary_text(project, date_from, date_to, summary_type=st)
            except Exception:
                blurb = ""
            if blurb:
                draw_string_safe(c, x0, y, "Quantitative monitoring summary", font_b, 11)
                y -= 16
                y = draw_wrapped_block(
                    c,
                    blurb,
                    x0,
                    y,
                    font_name=font_r,
                    font_size=9,
                    leading=12,
                    max_chars=90,
                    page_height=height,
                    bottom_margin=page_bottom,
                    top_margin=page_top,
                )
                y -= 6

        ai_draft = params.get("ai_draft")
        if isinstance(ai_draft, dict) and ai_draft:
            draw_string_safe(c, x0, y, "Narrative analysis (AI-assisted draft)", font_b, 12)
            y -= 20
            sections = [
                ("Executive summary", ai_draft.get("executive_summary")),
                ("Notable observations", ai_draft.get("notable_observations")),
                ("Alerts and deviations", ai_draft.get("alerts_and_deviations")),
                ("Operational concerns", ai_draft.get("operational_concerns")),
                ("Recommended follow-up", ai_draft.get("recommended_follow_up")),
            ]
            for sec_title, body in sections:
                if body is None or body == "" or body == []:
                    continue
                paginate_if_needed(100)
                draw_string_safe(c, x0, y, sec_title, font_b, 10)
                y -= 14
                if isinstance(body, list):
                    body_text = "\n".join(f"• {x}" for x in body if str(x).strip())
                else:
                    body_text = str(body)
                y = draw_wrapped_block(
                    c,
                    body_text,
                    x0,
                    y,
                    font_name=font_r,
                    font_size=8,
                    leading=10,
                    max_chars=92,
                    page_height=height,
                    bottom_margin=page_bottom,
                    top_margin=page_top,
                )
                y -= 6

        draw_string_safe(c, x0, y, "Engineer notes", font_b, 12)
        y -= 18
        notes_text = params.get("compiled_notes") or "No additional notes supplied."
        y = draw_wrapped_block(
            c,
            notes_text if isinstance(notes_text, str) else str(notes_text),
            x0,
            y,
            font_name=font_r,
            font_size=10,
            leading=14,
            max_chars=100,
            page_height=height,
            bottom_margin=page_bottom,
            top_margin=page_top,
        )
        c.save()
        pdf_buf.seek(0)
        report.file.save(
            f"report_{report_id}_{timezone.now().strftime('%Y%m%d')}.pdf",
            ContentFile(pdf_buf.read()),
            save=False,
        )
        report.status = "ready"
        report.save(update_fields=["status", "file"])
    except Exception as exc:
        logger.error("generate_report_task failed report_id=%s attempt=%s: %s", report_id, self.request.retries, exc)
        try:
            raise self.retry(exc=exc) from exc
        except MaxRetriesExceededError:
            logger.error(
                "generate_report_task permanently failed report_id=%s project_id=%s: %s",
                report_id,
                getattr(report, "project_id", None),
                exc,
            )
            report.status = "failed"
            report.error_message = str(exc)[:2000]
            report.save(update_fields=["status", "error_message"])


@shared_task(bind=True, max_retries=2, default_retry_delay=30)
def analyze_csv_upload_task(self, upload_id: int):
    """
    Background task: run AI analysis on an already-parsed CSV upload.

    The view sets parse_status='ok' and analysis_status='running', saves the
    record, then enqueues this task.  We re-parse the stored file to recover
    the cleaned CSV and call the AI service.
    """
    from apps.tg.models import UploadedTelemetryFile
    from apps.tg.services.csv_upload_analysis import analyze_csv_upload, parse_csv_file

    try:
        obj = UploadedTelemetryFile.objects.select_related("uploaded_by").get(pk=upload_id)
    except UploadedTelemetryFile.DoesNotExist:
        return

    try:
        obj.file.seek(0)
        parse_result = parse_csv_file(obj.file)

        if not parse_result["ok"]:
            obj.analysis_status = "failed"
            obj.save(update_fields=["analysis_status"])
            return

        analysis = analyze_csv_upload(
            cleaned_csv=parse_result["cleaned_csv"],
            original_filename=obj.original_filename,
            user=obj.uploaded_by,
            project_id=obj.project_id,
        )

        if analysis.get("error"):
            # Retry with exponential backoff on rate-limit errors.
            if "rate_limit" in str(analysis.get("error", "")).lower() or "rate-limit" in str(analysis.get("error", "")).lower():
                attempt = self.request.retries
                countdown = 30 * (2 ** attempt)
                logger.warning("analyze_csv_upload_task rate-limited upload_id=%s, retry %s in %ss", upload_id, attempt + 1, countdown)
                try:
                    raise self.retry(countdown=countdown)
                except MaxRetriesExceededError:
                    pass
            obj.analysis_status = "failed"
            obj.analysis = {"error": analysis["error"]}
        else:
            obj.analysis_status = "ready"
            obj.analysis = analysis
            obj.analysis_model = analysis.get("model", "")

        obj.save(update_fields=["analysis_status", "analysis", "analysis_model"])

    except Exception as exc:
        logger.error("analyze_csv_upload_task failed upload_id=%s: %s", upload_id, exc)
        try:
            raise self.retry(exc=exc) from exc
        except MaxRetriesExceededError:
            obj.analysis_status = "failed"
            obj.analysis = {"error": str(exc)[:500]}
            obj.save(update_fields=["analysis_status", "analysis"])


@shared_task(bind=True, max_retries=2, default_retry_delay=15)
def analyze_telemetry_ai_task(self, reading_id: int):
    """Post-ingest anomaly scan and trend projection (deterministic)."""
    from apps.tg.services.telemetry_ai import run_analyze_telemetry_ai

    try:
        return run_analyze_telemetry_ai(reading_id)
    except Exception as exc:
        raise self.retry(exc=exc) from exc


def _next_scheduled_run(frequency: str, from_ts):
    from datetime import timedelta

    if frequency == "daily":
        return from_ts + timedelta(days=1)
    if frequency == "monthly":
        return from_ts + timedelta(days=30)
    return from_ts + timedelta(weeks=1)


@shared_task
def run_due_scheduled_reports():
    from apps.tg.models import Report, ScheduledReport

    now = timezone.now()
    due = ScheduledReport.objects.filter(is_active=True, next_run_at__lte=now).select_related(
        "project", "created_by"
    )
    for sr in due[:50]:
        report = Report.objects.create(
            project=sr.project,
            report_type=sr.report_type,
            generated_by=sr.created_by,
            parameters=dict(sr.filters or {}),
        )
        generate_report_task.delay(report.id)
        sr.last_run_at = now
        sr.next_run_at = _next_scheduled_run(sr.frequency, now)
        sr.save(update_fields=["last_run_at", "next_run_at"])


@shared_task
def escalate_stale_alerts():
    from datetime import timedelta

    from apps.tg.models import Alert

    threshold = timezone.now() - timedelta(hours=4)
    stale = Alert.objects.filter(status="new", created_at__lt=threshold).select_related(
        "smart_metadata"
    )[:200]
    for alert in stale:
        try:
            m = alert.smart_metadata
        except Exception:
            continue
        if m.escalation_level >= 3:
            continue
        m.escalation_level += 1
        extra = "\n[Escalated: no acknowledgement within policy window.]"
        m.reasoning = (m.reasoning or "")[:1800] + extra
        m.save(update_fields=["escalation_level", "reasoning"])


@shared_task
def refresh_offline_devices():
    from apps.tg.models import Device

    from apps.tg.services.device_health import (
        compute_device_health,
        evaluate_device_health_alerts,
        sync_device_status_from_health,
    )

    for device in Device.objects.select_related("project").iterator(chunk_size=200):
        h = compute_device_health(device)
        sync_device_status_from_health(device, h)
        evaluate_device_health_alerts(device)


@shared_task
def poll_devices_telemetry():
    from apps.tg.services.device_poll import run_scheduled_polls

    return run_scheduled_polls()


@shared_task(bind=True, max_retries=2, default_retry_delay=30)
def send_alert_email_task(self, alert_id: int):
    """Send email notification for a newly created alert."""
    try:
        from apps.tg.services.alert_notifications import notify_alert_by_email
        notify_alert_by_email(alert_id)
    except Exception as exc:
        logger.error("send_alert_email_task failed alert_id=%s: %s", alert_id, exc)
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def deliver_alert_webhook_task(self, webhook_id: int, event_type: str, payload: dict):
    """Deliver a single webhook event; retries on failure."""
    attempt = self.request.retries + 1
    from apps.tg.services.webhook_service import deliver_webhook
    success = deliver_webhook(webhook_id, event_type, payload, attempt=attempt)
    if not success and self.request.retries < self.max_retries:
        raise self.retry()


@shared_task
def enforce_data_retention_task():
    """Delete TelemetryReading rows exceeding each company's configured TTL. Runs daily."""
    from apps.tg.models import DataRetentionPolicy
    from apps.tg.services.data_retention import enforce_retention_for_company

    company_ids = (
        DataRetentionPolicy.objects.filter(is_active=True)
        .values_list("company_id", flat=True)
        .distinct()
    )
    totals = {"deleted": 0, "companies": 0}
    for cid in company_ids:
        result = enforce_retention_for_company(cid)
        totals["deleted"] += result["deleted"]
        totals["companies"] += 1
    logger.info(
        "enforce_data_retention_task: companies=%s total_deleted=%s",
        totals["companies"], totals["deleted"],
    )
    return totals


@shared_task
def expire_device_commands_task():
    """Mark pending/sent DeviceCommand rows past their expires_at as timed_out. Runs every 5 min."""
    from apps.tg.services.device_commands import expire_stale_commands
    updated = expire_stale_commands()
    return {"timed_out": updated}
