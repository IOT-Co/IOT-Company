# Generated manually for product completeness: demo flag, user prefs, alert lifecycle, scheduled reports

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


def backfill_resolved_at(apps, schema_editor):
    Alert = apps.get_model("tg", "Alert")
    for a in Alert.objects.filter(status="resolved", resolved_at__isnull=True).iterator():
        a.resolved_at = a.created_at
        a.save(update_fields=["resolved_at"])


class Migration(migrations.Migration):

    dependencies = [
        ("tg", "0004_user_dashboard_layout"),
    ]

    operations = [
        migrations.AddField(
            model_name="company",
            name="is_demo",
            field=models.BooleanField(
                default=False,
                help_text="Sales/demo tenant: UI may show demo ribbon and preloaded data.",
            ),
        ),
        migrations.AddField(
            model_name="user",
            name="notification_preferences",
            field=models.JSONField(
                blank=True,
                default=dict,
                help_text="email_alerts, sms_alerts, critical_only_email, daily_summary_email, weekly_report_email",
            ),
        ),
        migrations.AddField(
            model_name="user",
            name="report_preferences",
            field=models.JSONField(
                blank=True,
                default=dict,
                help_text="default_project_id, scheduled_report_email",
            ),
        ),
        migrations.AddField(
            model_name="user",
            name="onboarding_dismissed_at",
            field=models.DateTimeField(
                blank=True,
                help_text="When set, dashboard may hide the onboarding checklist.",
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="alert",
            name="resolved_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="alert",
            name="assigned_to",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="alerts_assigned",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AddField(
            model_name="alert",
            name="resolved_by",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="alerts_resolved",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.CreateModel(
            name="ScheduledReport",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("report_type", models.CharField(default="monitoring_summary", max_length=64)),
                (
                    "frequency",
                    models.CharField(
                        choices=[
                            ("daily", "Daily"),
                            ("weekly", "Weekly"),
                            ("monthly", "Monthly"),
                        ],
                        default="weekly",
                        max_length=16,
                    ),
                ),
                ("filters", models.JSONField(blank=True, default=dict)),
                (
                    "recipient_emails",
                    models.JSONField(
                        blank=True,
                        default=list,
                        help_text="List of email strings for future outbound delivery.",
                    ),
                ),
                ("is_active", models.BooleanField(default=True)),
                ("last_run_at", models.DateTimeField(blank=True, null=True)),
                ("next_run_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "company",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="scheduled_reports",
                        to="tg.company",
                    ),
                ),
                (
                    "created_by",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="scheduled_reports_created",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "project",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="scheduled_reports",
                        to="tg.project",
                    ),
                ),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
        migrations.RunPython(backfill_resolved_at, migrations.RunPython.noop),
    ]
