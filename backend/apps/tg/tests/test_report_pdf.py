"""Unicode PDF font registration and drawing."""

from __future__ import annotations

import io

from django.test import SimpleTestCase, override_settings
from reportlab.lib.pagesizes import letter

from apps.tg.services import report_pdf as report_pdf_mod
from apps.tg.services.report_pdf import (
    BrandedReportCanvas,
    draw_string_safe,
    get_pdf_font_names,
    resolve_document_title,
)


class ReportPdfTests(SimpleTestCase):
    def tearDown(self):
        report_pdf_mod._REGISTERED_NAMES = None

    def test_get_pdf_font_names_uses_dejavu_when_bundled(self):
        regular, bold = get_pdf_font_names()
        self.assertEqual(regular, "TGDejaVu")
        self.assertEqual(bold, "TGDejaVu-Bold")

    @override_settings(PDF_FONT_REGULAR="/nonexistent/font.ttf", PDF_FONT_BOLD="/nonexistent/bold.ttf")
    def test_get_pdf_font_names_falls_back_to_helvetica(self):
        report_pdf_mod._REGISTERED_NAMES = None
        regular, bold = get_pdf_font_names()
        self.assertEqual(regular, "Helvetica")
        self.assertEqual(bold, "Helvetica-Bold")

    def test_unicode_pdf_roundtrip(self):
        report_pdf_mod._REGISTERED_NAMES = None
        fr, fb = get_pdf_font_names()
        buf = io.BytesIO()
        c = BrandedReportCanvas(
            buf,
            pagesize=letter,
            footer_lines=["Straße — café résumé"],
            font_regular=fr,
        )
        h = letter[1]
        draw_string_safe(c, 50, h - 50, "Résumé / naïve / monitoring", fb, 14)
        c.save()
        data = buf.getvalue()
        self.assertTrue(data.startswith(b"%PDF"))

    def test_resolve_document_title_override(self):
        titles = {"monitoring_summary": "TESTOGAUGE — Monitoring summary report"}
        t = resolve_document_title(
            "monitoring_summary",
            titles,
            {"pdf_title_override": "Custom title — étude"},
        )
        self.assertEqual(t, "Custom title — étude")
