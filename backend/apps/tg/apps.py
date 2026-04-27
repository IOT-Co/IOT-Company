from django.apps import AppConfig


class TgConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.tg"
    label = "tg"
    verbose_name = "TESTOGAUGE platform"

    def ready(self):
        from . import signals  # noqa: F401
        self._check_pdf_fonts()

    @staticmethod
    def _check_pdf_fonts():
        """Warn at startup if DejaVu fonts are missing; PDF exports will fall back to Helvetica."""
        try:
            from .services.report_pdf import get_pdf_font_names
            regular, _ = get_pdf_font_names()
            if regular == "Helvetica":
                import logging
                logging.getLogger(__name__).warning(
                    "PDF font DejaVu not found — PDF exports will use Helvetica (non-Latin "
                    "characters may be replaced). Install DejaVu TTF under apps/tg/fonts/ "
                    "or set PDF_FONT_REGULAR / PDF_FONT_BOLD in the environment."
                )
        except Exception:
            pass
