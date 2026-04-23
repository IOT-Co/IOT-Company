# PDF fonts (DejaVu)

`DejaVuSans.ttf` and `DejaVuSans-Bold.ttf` are from the [DejaVu fonts](https://dejavu-fonts.github.io/) project (see `LICENSE` in this directory).

They are used by [`services/report_pdf.py`](../services/report_pdf.py) so exported monitoring PDFs render Unicode text (accented Latin, symbols, etc.) instead of failing on Helvetica’s Latin-1 limit.

To use different faces, set `PDF_FONT_REGULAR` and `PDF_FONT_BOLD` in `backend/.env` to absolute paths of `.ttf` files.
