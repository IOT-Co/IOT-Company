from django.apps import AppConfig


class TgConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.tg"
    label = "tg"
    verbose_name = "TESTOGAUGE platform"

    def ready(self):
        from . import signals  # noqa: F401
