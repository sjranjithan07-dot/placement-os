"""Durable email outbox. Delivery occurs via SMTP (e.g. Gmail 2-Step App Password) or Resend when configured."""
import logging
import os
import smtplib
from datetime import UTC, datetime
from email.message import EmailMessage
from uuid import uuid4

from ..core.config import settings
from ..database import connection

log = logging.getLogger(__name__)


def queue_email(user_id: str, email_type: str, subject: str, body: str, scheduled_for: str) -> str:
    outbox_id = str(uuid4())
    now_iso = datetime.now(UTC).isoformat()
    with connection() as db:
        db.execute(
            '''INSERT INTO email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)''',
            (outbox_id, user_id, email_type, subject, body, scheduled_for, None, 'PENDING', now_iso)
        )
    return outbox_id


def deliver_due(force_all: bool = False) -> dict:
    """Delivers pending scheduled emails.
    If force_all=True, delivers all PENDING emails immediately regardless of scheduled_for timestamp.
    Supports Gmail SMTP (smtp.gmail.com:587 with 2-Step Verification App Password).
    """
    smtp_host = (settings.smtp_host or os.getenv('SMTP_HOST') or '').strip()
    smtp_port = int(settings.smtp_port or os.getenv('SMTP_PORT') or 587)
    smtp_user = (settings.smtp_username or os.getenv('SMTP_USERNAME') or '').strip()
    smtp_pass = (settings.smtp_password or os.getenv('SMTP_PASSWORD') or '').strip()
    smtp_from = (settings.smtp_from or os.getenv('SMTP_FROM') or settings.email_from or smtp_user).strip()

    if not smtp_host:
        log.info("SMTP host is not configured. Email recorded in outbox as PENDING.")
        return {'sent': 0, 'pending': 0, 'configured': False, 'reason': 'SMTP not configured'}

    now = datetime.now(UTC).isoformat()
    with connection() as db:
        if force_all:
            query = "SELECT email_outbox.*, users.email AS user_email, users.name AS user_name FROM email_outbox JOIN users ON users.id=email_outbox.user_id WHERE email_outbox.status IN ('PENDING', 'RETRY')"
            params = ()
        else:
            query = "SELECT email_outbox.*, users.email AS user_email, users.name AS user_name FROM email_outbox JOIN users ON users.id=email_outbox.user_id WHERE email_outbox.status IN ('PENDING', 'RETRY') AND email_outbox.scheduled_for <= ?"
            params = (now,)

        rows = db.execute(query, params).fetchall()
        if not rows:
            return {'sent': 0, 'pending': 0, 'configured': True, 'message': 'No due emails pending'}

        sent_count = 0
        failed_count = 0

        try:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=25) as server:
                # Use TLS if supported / port 587
                if smtp_port in (587, 25, 2525):
                    try:
                        server.starttls()
                    except Exception as e:
                        log.debug("starttls skipped or not supported: %s", e)

                if smtp_user and smtp_pass:
                    # Clean up Google 16-character App Password (remove internal spaces if any)
                    clean_pass = smtp_pass.replace(' ', '') if 'gmail.com' in smtp_host.lower() else smtp_pass
                    server.login(smtp_user, clean_pass)

                for r in rows:
                    item = dict(r)
                    target_email = item.get('user_email') or item.get('email')
                    if not target_email:
                        continue

                    message = EmailMessage()
                    message['Subject'] = item['subject']
                    message['From'] = smtp_from or smtp_user
                    message['To'] = target_email
                    message.set_content(item['body'])

                    try:
                        server.send_message(message)
                        db.execute('UPDATE email_outbox SET status=?, sent_at=? WHERE id=?', ('SENT', now, item['id']))
                        sent_count += 1
                        log.info("Delivered email %s (%s) to %s", item['id'], item['email_type'], target_email)
                    except Exception as exc:
                        failed_count += 1
                        log.warning("Failed sending email %s to %s: %s", item['id'], target_email, exc)
                        db.execute('UPDATE email_outbox SET status=? WHERE id=?', ('RETRY', item['id']))

        except Exception as exc:
            log.error("SMTP Connection failed to %s:%s: %s", smtp_host, smtp_port, exc)
            return {'sent': sent_count, 'failed': len(rows) - sent_count, 'configured': True, 'error': str(exc)}

    return {'sent': sent_count, 'failed': failed_count, 'configured': True}
