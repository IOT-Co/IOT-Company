import os

from celery import Celery
from celery.schedules import crontab

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

app = Celery("testogauge")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

# Global task defaults: hard time limit 5 min, soft limit 4 min, max 3 retries
app.conf.task_soft_time_limit = 240  # seconds — triggers SoftTimeLimitExceeded
app.conf.task_time_limit = 300       # seconds — worker kills task if it exceeds this
app.conf.task_max_retries = 3
app.conf.task_acks_late = True       # re-queue on worker crash
app.conf.worker_prefetch_multiplier = 1  # one task at a time per worker process

app.conf.beat_schedule = {
    "run-due-scheduled-reports": {
        "task": "apps.tg.tasks.run_due_scheduled_reports",
        "schedule": crontab(minute="*/15"),
        "options": {
            "soft_time_limit": 240,
            "time_limit": 300,
        },
    },
    "escalate-stale-alerts": {
        "task": "apps.tg.tasks.escalate_stale_alerts",
        "schedule": crontab(minute="*/30"),
        "options": {
            "soft_time_limit": 120,
            "time_limit": 150,
        },
    },
    "refresh-device-staleness": {
        "task": "apps.tg.tasks.refresh_offline_devices",
        "schedule": crontab(minute="*/10"),
        "options": {
            "soft_time_limit": 120,
            "time_limit": 150,
        },
    },
    "poll-devices-telemetry": {
        "task": "apps.tg.tasks.poll_devices_telemetry",
        "schedule": crontab(minute="*/2"),
        "options": {
            # Tight limit: if it doesn't finish in 90s the next run is already due
            "soft_time_limit": 80,
            "time_limit": 90,
            # Rate-limit: at most 30 tasks/minute to prevent queue flooding
            "rate_limit": "30/m",
        },
    },
    "enforce-data-retention": {
        "task": "apps.tg.tasks.enforce_data_retention_task",
        "schedule": crontab(hour=2, minute=0),  # daily at 02:00 UTC
        "options": {"soft_time_limit": 300, "time_limit": 360},
    },
    "expire-device-commands": {
        "task": "apps.tg.tasks.expire_device_commands_task",
        "schedule": crontab(minute="*/5"),
        "options": {"soft_time_limit": 30, "time_limit": 45},
    },
}
