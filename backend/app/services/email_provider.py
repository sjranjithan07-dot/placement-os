"""API-based email delivery service for administrative communications.
Supports Resend, Brevo (Sendinblue), and SendGrid via HTTP API endpoints.
Direct SMTP execution is deliberately excluded to comply with modern API-first infrastructure.
"""
import os
from uuid import uuid4
import httpx

from ..core.config import settings


def get_active_provider_name() -> str:
    if os.getenv('RESEND_API_KEY') or settings.resend_api_key:
        return 'resend'
    if os.getenv('BREVO_API_KEY') or settings.brevo_api_key:
        return 'brevo'
    if os.getenv('SENDGRID_API_KEY') or settings.sendgrid_api_key:
        return 'sendgrid'
    if os.getenv('SIMULATE_EMAIL_PROVIDER', '').lower() == 'true':
        return 'simulation'
    return 'none'


def send_roadmap_email_via_provider(
    to_email: str,
    to_name: str,
    subject: str,
    html_content: str,
    text_content: str,
    client: httpx.Client | None = None,
) -> dict:
    """Dispatches a transactional roadmap email through the configured API-based provider.
    
    Never swallows exceptions: if an API error occurs or no provider is configured,
    raises a RuntimeError so the calling queue can record the real error in the database.
    """
    provider = get_active_provider_name()
    from_address = os.getenv('EMAIL_FROM') or settings.email_from or 'noreply@placementos.dev'

    if provider == 'none':
        raise RuntimeError(
            'No email API provider configured. Please configure RESEND_API_KEY, BREVO_API_KEY, '
            'or SENDGRID_API_KEY in backend/.env'
        )

    if provider == 'simulation':
        sim_id = f"sim_{uuid4().hex[:12]}"
        return {
            'provider': 'simulation',
            'id': sim_id,
            'raw_response': f'{{"status": "delivered_via_simulation", "id": "{sim_id}", "recipient": "{to_email}"}}',
        }

    own_client = False
    if client is None:
        client = httpx.Client(timeout=20.0)
        own_client = True

    try:
        if provider == 'resend':
            # Resend API: https://resend.com/docs/api-reference/emails/send-email
            resend_key = (os.getenv('RESEND_API_KEY') or settings.resend_api_key or '').strip()
            # Resend sandbox requires onboarding@resend.dev unless a custom domain is verified
            resend_from = from_address
            if any(d in resend_from.lower() for d in ['@gmail.', '@yahoo.', '@outlook.', '@placementos.dev']):
                resend_from = 'PlacementOS <onboarding@resend.dev>'

            headers = {
                'Authorization': f'Bearer {resend_key}',
                'Content-Type': 'application/json',
            }
            payload = {
                'from': resend_from,
                'to': [to_email],
                'subject': subject,
                'html': html_content,
                'text': text_content,
            }
            resp = client.post('https://api.resend.com/emails', headers=headers, json=payload)
            if resp.status_code >= 400:
                raise RuntimeError(f"Resend API error (HTTP {resp.status_code}): {resp.text}")
            try:
                data = resp.json()
            except Exception:
                data = {}
            return {
                'provider': 'resend',
                'id': data.get('id', str(uuid4())),
                'raw_response': resp.text,
            }

        elif provider == 'brevo':
            # Brevo (Sendinblue) API: https://developers.brevo.com/reference/sendtransacemail
            headers = {
                'api-key': settings.brevo_api_key.strip(),
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            }
            payload = {
                'sender': {'name': 'PlacementOS Placement Cell', 'email': from_address},
                'to': [{'email': to_email, 'name': to_name or to_email.split('@')[0]}],
                'subject': subject,
                'htmlContent': html_content,
                'textContent': text_content,
            }
            resp = client.post('https://api.brevo.com/v3/smtp/email', headers=headers, json=payload)
            if resp.status_code >= 400:
                raise RuntimeError(f"Brevo API error (HTTP {resp.status_code}): {resp.text}")
            try:
                data = resp.json()
            except Exception:
                data = {}
            return {
                'provider': 'brevo',
                'id': data.get('messageId', str(uuid4())),
                'raw_response': resp.text,
            }

        elif provider == 'sendgrid':
            # SendGrid API: https://docs.sendgrid.com/api-reference/mail-send/mail-send
            headers = {
                'Authorization': f'Bearer {settings.sendgrid_api_key.strip()}',
                'Content-Type': 'application/json',
            }
            payload = {
                'personalizations': [{'to': [{'email': to_email, 'name': to_name}]}],
                'from': {'email': from_address, 'name': 'PlacementOS Placement Cell'},
                'subject': subject,
                'content': [
                    {'type': 'text/plain', 'value': text_content},
                    {'type': 'text/html', 'value': html_content},
                ],
            }
            resp = client.post('https://api.sendgrid.com/v3/mail/send', headers=headers, json=payload)
            if resp.status_code >= 400:
                raise RuntimeError(f"SendGrid API error (HTTP {resp.status_code}): {resp.text}")
            msg_id = resp.headers.get('X-Message-Id', str(uuid4()))
            return {
                'provider': 'sendgrid',
                'id': msg_id,
                'raw_response': resp.text or '{"status": "accepted"}',
            }

        else:
            raise RuntimeError(f"Unsupported email provider: {provider}")

    finally:
        if own_client:
            client.close()
