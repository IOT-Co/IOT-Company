"""
Migration 0018: Add ThingsBoard-inspired models
  - AlertComment (threaded alert collaboration)
  - NotificationChannel (Slack/Teams/email/SMS routing)
  - DeviceCommand (remote device control / RPC)
  - DataRetentionPolicy (TTL enforcement for TelemetryReading)
  - Index on TelemetryReading.created_at (needed by retention enforcement)
"""

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("tg", "0017_alter_token_ids"),
    ]

    operations = [
        # ---------------------------------------------------------------
        # AlertComment
        # ---------------------------------------------------------------
        migrations.CreateModel(
            name="AlertComment",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("is_deleted", models.BooleanField(default=False, db_index=True)),
                ("deleted_at", models.DateTimeField(blank=True, null=True)),
                ("body", models.TextField()),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "alert",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="comments",
                        to="tg.alert",
                    ),
                ),
                (
                    "author",
                    models.ForeignKey(
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="alert_comments",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "ordering": ["created_at"],
            },
        ),
        # ---------------------------------------------------------------
        # NotificationChannel
        # ---------------------------------------------------------------
        migrations.CreateModel(
            name="NotificationChannel",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=128)),
                (
                    "channel_type",
                    models.CharField(
                        choices=[
                            ("slack", "Slack"),
                            ("msteams", "MS Teams"),
                            ("email", "Email"),
                            ("sms", "SMS"),
                        ],
                        db_index=True,
                        max_length=16,
                    ),
                ),
                ("webhook_url", models.URLField(blank=True, max_length=512)),
                ("filters", models.JSONField(blank=True, default=dict)),
                ("is_active", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "company",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="notification_channels",
                        to="tg.company",
                    ),
                ),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
        # ---------------------------------------------------------------
        # DeviceCommand
        # ---------------------------------------------------------------
        migrations.CreateModel(
            name="DeviceCommand",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "method",
                    models.CharField(
                        help_text='"restart", "set_interval", "get_info"',
                        max_length=64,
                    ),
                ),
                ("params", models.JSONField(blank=True, default=dict)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("pending", "Pending"),
                            ("sent", "Sent"),
                            ("acknowledged", "Acknowledged"),
                            ("completed", "Completed"),
                            ("failed", "Failed"),
                            ("timed_out", "Timed out"),
                        ],
                        db_index=True,
                        default="pending",
                        max_length=16,
                    ),
                ),
                ("result", models.JSONField(blank=True, default=dict)),
                ("error_message", models.TextField(blank=True)),
                ("sent_at", models.DateTimeField(blank=True, null=True)),
                ("completed_at", models.DateTimeField(blank=True, null=True)),
                ("expires_at", models.DateTimeField()),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "device",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="commands",
                        to="tg.device",
                    ),
                ),
                (
                    "issued_by",
                    models.ForeignKey(
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="device_commands",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
        migrations.AddIndex(
            model_name="devicecommand",
            index=models.Index(
                fields=["device", "status", "-created_at"],
                name="devcmd_dev_status_idx",
            ),
        ),
        # ---------------------------------------------------------------
        # DataRetentionPolicy
        # ---------------------------------------------------------------
        migrations.CreateModel(
            name="DataRetentionPolicy",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "retention_days",
                    models.PositiveIntegerField(
                        help_text="TelemetryReading rows older than this many days will be deleted."
                    ),
                ),
                ("is_active", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "company",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="retention_policies",
                        to="tg.company",
                    ),
                ),
                (
                    "device_type",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="retention_policies",
                        to="tg.devicetype",
                    ),
                ),
                (
                    "created_by",
                    models.ForeignKey(
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="retention_policies_created",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "ordering": ["company", "device_type"],
            },
        ),
        migrations.AlterUniqueTogether(
            name="dataretentionpolicy",
            unique_together={("company", "device_type")},
        ),
        # ---------------------------------------------------------------
        # Index on TelemetryReading.created_at for efficient retention queries
        # ---------------------------------------------------------------
        migrations.AddIndex(
            model_name="telemetryreading",
            index=models.Index(
                fields=["created_at"],
                name="telreading_created_at_idx",
            ),
        ),
    ]
