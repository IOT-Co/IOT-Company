import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("tg", "0007_company_billing_meta"),
    ]

    operations = [
        migrations.AddField(
            model_name="company",
            name="contact_email",
            field=models.EmailField(blank=True, default="", max_length=254),
        ),
        migrations.AddField(
            model_name="company",
            name="contact_phone",
            field=models.CharField(blank=True, default="", max_length=64),
        ),
        migrations.AddField(
            model_name="company",
            name="status",
            field=models.CharField(
                choices=[("active", "Active"), ("suspended", "Suspended")],
                db_index=True,
                default="active",
                help_text="Customer account lifecycle (separate from project health).",
                max_length=32,
            ),
        ),
        migrations.AddField(
            model_name="company",
            name="internal_notes",
            field=models.TextField(
                blank=True,
                default="",
                help_text="Internal-only notes for operations and support.",
            ),
        ),
        migrations.AddField(
            model_name="company",
            name="updated_at",
            field=models.DateTimeField(auto_now=True),
        ),
        migrations.AddField(
            model_name="project",
            name="operational_status",
            field=models.CharField(
                choices=[
                    ("active", "Active"),
                    ("on_hold", "On hold"),
                    ("completed", "Completed"),
                    ("archived", "Archived"),
                ],
                db_index=True,
                default="active",
                help_text="Project lifecycle for ops (planning, archive). Not the same as health status.",
                max_length=32,
            ),
        ),
        migrations.AlterField(
            model_name="project",
            name="status",
            field=models.CharField(
                choices=[
                    ("healthy", "Healthy"),
                    ("warning", "Warning"),
                    ("degraded", "Degraded"),
                ],
                default="healthy",
                help_text="Aggregated health signal for dashboard (healthy / warning / degraded).",
                max_length=32,
            ),
        ),
        migrations.AddField(
            model_name="asset",
            name="location_label",
            field=models.CharField(
                blank=True,
                default="",
                help_text="Human-readable location (site, structure, chainage).",
                max_length=512,
            ),
        ),
        migrations.AddField(
            model_name="asset",
            name="asset_notes",
            field=models.TextField(
                blank=True,
                default="",
                help_text="Field notes for this asset (not monitoring discussion threads).",
            ),
        ),
        migrations.AddField(
            model_name="asset",
            name="updated_at",
            field=models.DateTimeField(auto_now=True),
        ),
        migrations.AddField(
            model_name="devicetype",
            name="created_at",
            field=models.DateTimeField(
                auto_now_add=True,
                default=django.utils.timezone.now,
            ),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name="device",
            name="retired_at",
            field=models.DateTimeField(
                blank=True,
                help_text="When the device was retired (no longer accepting telemetry).",
                null=True,
            ),
        ),
        migrations.AlterField(
            model_name="device",
            name="api_key_hash",
            field=models.CharField(
                blank=True,
                editable=False,
                help_text="SHA-256 of device API key; empty until credentials are issued in admin or API.",
                max_length=128,
                null=True,
            ),
        ),
        migrations.AlterField(
            model_name="device",
            name="onboarding_state",
            field=models.CharField(
                choices=[
                    ("draft", "Draft"),
                    ("registered", "Registered"),
                    ("credentials_issued", "Credentials issued"),
                    ("awaiting_first_data", "Awaiting first data"),
                    ("active", "Active"),
                    ("offline", "Offline"),
                    ("retired", "Retired"),
                ],
                db_index=True,
                default="registered",
                help_text="draft → registered (physical device recorded) → credentials_issued → awaiting_first_data → active (first telemetry) / offline / retired.",
                max_length=32,
            ),
        ),
    ]
