from __future__ import annotations

import smtplib
from email.message import EmailMessage

from backend.app.core.config import settings


def send_risk_alert(recipient: str | None, student_name: str, risk_score: float, risk_label: str) -> bool:
    if not all([settings.smtp_host, settings.smtp_sender, recipient]):
        return False

    message = EmailMessage()
    message["Subject"] = f"EduPredict AI risk alert: {student_name}"
    message["From"] = settings.smtp_sender or "no-reply@edupredict.ai"
    message["To"] = recipient
    message.set_content(
        f"Student: {student_name}\nRisk score: {risk_score:.2f}\nRisk label: {risk_label}\n\nPlease review the student profile in EduPredict AI."
    )

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        server.starttls()
        if settings.smtp_username and settings.smtp_password:
            server.login(settings.smtp_username, settings.smtp_password)
        server.send_message(message)
    return True
