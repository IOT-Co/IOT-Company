from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import apps.tg.models


class Migration(migrations.Migration):

    dependencies = [
        ("tg", "0018_thingsboard_features"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="UploadedTelemetryFile",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("original_filename", models.CharField(max_length=255)),
                ("file", models.FileField(upload_to=apps.tg.models.csv_upload_to)),
                ("row_count", models.PositiveIntegerField(blank=True, null=True)),
                ("column_names", models.JSONField(blank=True, default=list)),
                ("parse_status", models.CharField(
                    choices=[("pending", "Pending"), ("ok", "OK"), ("error", "Error")],
                    default="pending",
                    max_length=16,
                )),
                ("parse_notes", models.TextField(blank=True)),
                ("analysis_status", models.CharField(
                    choices=[
                        ("pending", "Pending"),
                        ("running", "Running"),
                        ("ready", "Ready"),
                        ("failed", "Failed"),
                    ],
                    default="pending",
                    max_length=16,
                )),
                ("analysis", models.JSONField(blank=True, null=True)),
                ("analysis_model", models.CharField(blank=True, max_length=64)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("company", models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name="telemetry_uploads",
                    to="tg.company",
                )),
                ("uploaded_by", models.ForeignKey(
                    null=True,
                    on_delete=django.db.models.deletion.SET_NULL,
                    related_name="telemetry_uploads",
                    to=settings.AUTH_USER_MODEL,
                )),
                ("device", models.ForeignKey(
                    blank=True,
                    null=True,
                    on_delete=django.db.models.deletion.SET_NULL,
                    related_name="telemetry_uploads",
                    to="tg.device",
                )),
                ("asset", models.ForeignKey(
                    blank=True,
                    null=True,
                    on_delete=django.db.models.deletion.SET_NULL,
                    related_name="telemetry_uploads",
                    to="tg.asset",
                )),
                ("project", models.ForeignKey(
                    blank=True,
                    null=True,
                    on_delete=django.db.models.deletion.SET_NULL,
                    related_name="telemetry_uploads",
                    to="tg.project",
                )),
            ],
            options={"ordering": ["-created_at"]},
        ),
    ]
