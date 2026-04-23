"""
Unicode-capable PDF generation for monitoring reports.

Uses bundled DejaVu Sans TTF (see ``apps/tg/fonts/LICENSE``) so project names,
notes, and AI narrative can include accented Latin, symbols, and many other
glyphs. Override paths via ``PDF_FONT_REGULAR`` / ``PDF_FONT_BOLD`` in Django
settings (environment-driven in ``config/settings.py``).
"""

from __future__ import annotations

import logging
import textwrap
from pathlib import Path
from typing import Iterable

from django.conf import settings
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

logger = logging.getLogger(__name__)

_FONT_DIR = Path(__file__).resolve().parent.parent / "fonts"
_REGISTERED_NAMES: tuple[str, str] | None = None


def _try_register_ttf(name: str, path: Path) -> bool:
    if not path.is_file():
        return False
    try:
        pdfmetrics.registerFont(TTFont(name, str(path)))
        return True
    except Exception:
        logger.exception("Failed to register PDF font from %s", path)
        return False


def get_pdf_font_names() -> tuple[str, str]:
    """
    Return (regular, bold) ReportLab font names.

    Prefers bundled DejaVu or ``settings.PDF_FONT_REGULAR`` /
    ``settings.PDF_FONT_BOLD``. Falls back to Helvetica (Latin-1 only).
    """
    global _REGISTERED_NAMES
    if _REGISTERED_NAMES is not None:
        return _REGISTERED_NAMES

    regular_path = (getattr(settings, "PDF_FONT_REGULAR", None) or "").strip()
    bold_path = (getattr(settings, "PDF_FONT_BOLD", None) or "").strip()
    if not regular_path:
        regular_path = str(_FONT_DIR / "DejaVuSans.ttf")
    if not bold_path:
        bold_path = str(_FONT_DIR / "DejaVuSans-Bold.ttf")

    reg_name = "TGDejaVu"
    bold_name = "TGDejaVu-Bold"

    ok_reg = _try_register_ttf(reg_name, Path(regular_path))
    ok_bold = _try_register_ttf(bold_name, Path(bold_path))
    if ok_reg and not ok_bold:
        ok_bold = _try_register_ttf(bold_name, Path(regular_path))

    if ok_reg and ok_bold:
        _REGISTERED_NAMES = (reg_name, bold_name)
        return _REGISTERED_NAMES

    logger.warning(
        "PDF fonts not registered; using Helvetica (non-Latin text may be replaced). "
        "Install DejaVu TTF under apps/tg/fonts/ or set PDF_FONT_REGULAR / PDF_FONT_BOLD.",
    )
    _REGISTERED_NAMES = ("Helvetica", "Helvetica-Bold")
    return _REGISTERED_NAMES


def wrap_text_lines(text: str, max_chars: int) -> list[str]:
    """Split text into wrapped lines (respects newlines; width in characters)."""
    lines: list[str] = []
    for block in (text or "").split("\n"):
        b = block.rstrip("\r")
        if not b.strip():
            lines.append("")
            continue
        wrapped = textwrap.wrap(
            b,
            width=max_chars,
            break_long_words=True,
            break_on_hyphens=False,
        )
        lines.extend(wrapped if wrapped else [""])
    return lines if lines else [""]


def draw_string_safe(
    c: canvas.Canvas,
    x: float,
    y: float,
    text: str,
    font_name: str,
    font_size: float,
) -> None:
    """Draw a single line; falls back for standard fonts that only accept WinAnsi."""
    c.setFont(font_name, font_size)
    t = text if text is not None else ""
    try:
        c.drawString(x, y, t)
    except (UnicodeEncodeError, ValueError, TypeError):
        safe = t.encode("latin-1", "replace").decode("latin-1")
        c.drawString(x, y, safe)


def draw_wrapped_block(
    c: canvas.Canvas,
    text: str,
    x: float,
    y: float,
    *,
    font_name: str,
    font_size: float,
    leading: float,
    max_chars: int,
    page_height: float,
    bottom_margin: float,
    top_margin: float,
) -> float:
    """Draw wrapped paragraphs; paginate when ``y`` crosses ``bottom_margin``. Returns new y."""
    for line in wrap_text_lines(text, max_chars):
        if y < bottom_margin + leading:
            c.showPage()
            y = page_height - top_margin
        draw_string_safe(c, x, y, line or " ", font_name, font_size)
        y -= leading
    return y


def resolve_document_title(
    report_type: str,
    default_titles: dict[str, str],
    params: dict,
) -> str:
    """Apply ``pdf_title_override``, optional ``pdf_title_prefix``, optional brand strip."""
    base = default_titles.get(
        report_type,
        default_titles.get("monitoring_summary", "Report"),
    )
    override = params.get("pdf_title_override")
    if isinstance(override, str) and override.strip():
        title = override.strip()[:500]
    else:
        title = base
    prefix = params.get("pdf_title_prefix")
    if isinstance(prefix, str) and prefix.strip():
        title = f"{prefix.strip()} {title}".strip()
    if params.get("pdf_strip_platform_brand") and "TESTOGAUGE — " in title:
        title = title.replace("TESTOGAUGE — ", "", 1).strip()
    return title


def footer_lines_from_params(params: dict, company_name: str = "") -> list[str]:
    """Build footer lines from ``pdf_footer`` / ``pdf_footer_lines`` / company."""
    lines: list[str] = []
    raw = params.get("pdf_footer")
    if isinstance(raw, str) and raw.strip():
        lines.extend([ln.strip() for ln in raw.split("\n") if ln.strip()])
    arr = params.get("pdf_footer_lines")
    if isinstance(arr, list):
        lines.extend(str(x).strip() for x in arr if str(x).strip())
    if params.get("pdf_footer_include_company") and company_name:
        lines.append(f"Organization: {company_name}")
    out = [ln for ln in lines if ln]
    if not out and company_name:
        out = [f"Prepared for: {company_name}"]
    return out[:6]


class BrandedReportCanvas(canvas.Canvas):
    """Draws a footer block when each page is finished or the PDF is saved."""

    def __init__(
        self,
        *args,
        footer_lines: Iterable[str] | None = None,
        font_regular: str = "Helvetica",
        **kwargs,
    ):
        super().__init__(*args, **kwargs)
        self._footer_lines = list(footer_lines or [])
        self._font_regular = font_regular

    def showPage(self):
        self._paint_footer()
        super().showPage()

    def save(self):
        self._paint_footer()
        super().save()

    def _paint_footer(self):
        if not self._footer_lines:
            return
        self.saveState()
        y = 36
        self.setFont(self._font_regular, 7)
        for ln in self._footer_lines:
            for chunk in wrap_text_lines(ln, 95)[:2]:
                draw_string_safe(self, 50, y, chunk, self._font_regular, 7)
                y += 9
            if y > 80:
                break
        self.restoreState()
