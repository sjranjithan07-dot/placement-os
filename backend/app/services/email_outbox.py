"""Durable email outbox. Delivery only occurs when SMTP is explicitly configured."""
from datetime import UTC, datetime
from uuid import uuid4
import smtplib
from email.message import EmailMessage

from ..core.config import settings
from ..database import connection


def queue_email(user_id: str, email_type: str, subject: str, body: str, scheduled_for: str) -> None:
    with connection() as db:
        db.execute(
            '''INSERT INTO email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)''',
            (str(uuid4()), user_id, email_type, subject, body, scheduled_for, None, 'PENDING', datetime.now(UTC).isoformat())
        )


def deliver_due() -> dict:
    if not all((settings.smtp_host, settings.smtp_username, settings.smtp_password, settings.smtp_from)):
        return {'sent': 0, 'pending': 0, 'configured': False}
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        rows = db.execute('SELECT email_outbox.*, users.email FROM email_outbox JOIN users ON users.id=email_outbox.user_id WHERE email_outbox.status=? AND email_outbox.scheduled_for<=?', ('PENDING', now)).fetchall()
        for row in rows:
            message = EmailMessage()
            message['Subject'], message['From'], message['To'] = row['subject'], settings.smtp_from, row['email']
            message.set_content(row['body'])
            try:
                with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20) as server:
                    server.starttls(); server.login(settings.smtp_username, settings.smtp_password); server.send_message(message)
                db.execute('UPDATE email_outbox SET status=?, sent_at=? WHERE id=?', ('SENT', now, row['id']))
            except OSError:
                db.execute('UPDATE email_outbox SET status=? WHERE id=?', ('RETRY', row['id']))
    return {'sent': len(rows), 'pending': 0, 'configured': True}
