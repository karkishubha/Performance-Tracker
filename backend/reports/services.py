from __future__ import annotations

from io import BytesIO

from openpyxl import Workbook
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


def build_participant_report_pdf(title: str, lines: list[str]) -> bytes:
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    pdf.setTitle(title)
    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(40, height - 50, title)
    pdf.setFont("Helvetica", 11)
    y = height - 80
    for line in lines:
        pdf.drawString(40, y, line[:110])
        y -= 16
        if y < 50:
            pdf.showPage()
            pdf.setFont("Helvetica", 11)
            y = height - 50
    pdf.save()
    return buffer.getvalue()


def build_program_report_xlsx(rows: list[tuple[str, str]]) -> bytes:
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Program Report"
    sheet.append(["Metric", "Value"])
    for metric, value in rows:
        sheet.append([metric, value])
    buffer = BytesIO()
    workbook.save(buffer)
    return buffer.getvalue()
