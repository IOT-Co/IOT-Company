# Hand-written migration: security hardening, soft-delete fields, new models.
# Addresses audit findings: indexes, soft-delete, Stripe idempotency, email verification.

import django.db.models.deletion
import django.utils.timezone
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("tg", "0015_invitations_pwreset_webhooks_device_tags"),
    ]

    operations = [
        # ── email_verified on User ────────────────────────────────────────────
        migrations.AddField(
            model_name="user",
            name="email_verified",
            field=models.BooleanField(
                default=False,
                help_text="Set to True once the user confirms their email address.",
            ),
        ),

        # ── Soft-delete fields on Company ─────────────────────────────────────
        migrations.AddField(
            model_name="company",
            name="is_deleted",
            field=models.BooleanField(default=False, db_index=True),
        ),
        migrations.AddField(
            model_name="company",
            name="deleted_at",
            field=models.DateTimeField(null=True, blank=True),
        ),

        # ── Soft-delete fields on Project ─────────────────────────────────────
        migrations.AddField(
            model_name="project",
            name="is_deleted",
            field=models.BooleanField(default=False, db_index=True),
        ),
        migrations.AddField(
            model_name="project",
            name="deleted_at",
            field=models.DateTimeField(null=True, blank=True),
        ),

        # ── Soft-delete fields on Asset ───────────────────────────────────────
        migrations.AddField(
            model_name="asset",
            name="is_deleted",
            field=models.BooleanField(default=False, db_index=True),
        ),
        migrations.AddField(
            model_name="asset",
            name="deleted_at",
            field=models.DateTimeField(null=True, blank=True),
        ),

        # ── Soft-delete fields on Device ──────────────────────────────────────
        migrations.AddField(
            model_name="device",
            name="is_deleted",
            field=models.BooleanField(default=False, db_index=True),
        ),
        migrations.AddField(
            model_name="device",
            name="deleted_at",
            field=models.DateTimeField(null=True, blank=True),
        ),

        # ── Soft-delete fields on Alert ───────────────────────────────────────
        migrations.AddField(
            model_name="alert",
            name="is_deleted",
            field=models.BooleanField(default=False, db_index=True),
        ),
        migrations.AddField(
            model_name="alert",
            name="deleted_at",
            field=models.DateTimeField(null=True, blank=True),
        ),

        # ── db_index on Alert.status ──────────────────────────────────────────
        migrations.AlterField(
            model_name="alert",
            name="status",
            field=models.CharField(
                max_length=16,
                choices=[
                    ("new", "New"),
                    ("acknowledged", "Acknowledged"),
                    ("resolved", "Resolved"),
                ],
                default="new",
                db_index=True,
            ),
        ),

        # ── db_index on Alert.severity ────────────────────────────────────────
        migrations.AlterField(
            model_name="alert",
            name="severity",
            field=models.CharField(max_length=16, db_index=True),
        ),

        # ── db_index on ThresholdRule.is_active ───────────────────────────────
        migrations.AlterField(
            model_name="thresholdrule",
            name="is_active",
            field=models.BooleanField(default=True, db_index=True),
        ),

        # ── Composite index on Alert(company, status, severity) ───────────────
        migrations.AddIndex(
            model_name="alert",
            index=models.Index(
                fields=["company", "status", "severity"],
                name="alert_co_status_sev_idx",
            ),
        ),

        # ── StripeEventLog (idempotency) ──────────────────────────────────────
        migrations.CreateModel(
            name="StripeEventLog",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("stripe_event_id", models.CharField(db_index=True, max_length=255, unique=True)),
                ("event_type", models.CharField(blank=True, max_length=128)),
                ("received_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "ordering": ["-received_at"],
            },
        ),

        # ── EmailVerificationToken ────────────────────────────────────────────
        migrations.CreateModel(
            name="EmailVerificationToken",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("token", models.CharField(db_index=True, max_length=128, unique=True)),
                ("verified", models.BooleanField(default=False)),
                ("expires_at", models.DateTimeField()),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="email_verification_tokens",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
    ]
