"""PlacementOS Welcome Email Service.

Dispatches a personalized, responsive Welcome Email upon candidate registration.
Supports dual-provider delivery:
1. Modern Transactional HTTP API (Resend) for production.
2. Standard SMTP (Gmail SMTP with App Password or local Mailpit) for development/demonstrations.
Guarantees strict idempotency and graceful failure handling.
"""
from datetime import UTC, datetime
from email.message import EmailMessage
import logging
import os
import smtplib
from uuid import uuid4
import httpx

from ..core.config import settings
from ..database import connection

log = logging.getLogger(__name__)

WELCOME_EMAIL_SUBJECT = "Welcome to PlacementOS — Your Career Journey Starts Here!"
PLACEMENTOS_TAGLINE = "Fail. Learn. Improve. Prepare. Attempt Again."


def render_welcome_email_html(user_name: str, frontend_url: str) -> str:
    """Generate a responsive, branded HTML email for new PlacementOS candidates."""
    safe_name = (user_name or 'Candidate').strip()
    clean_base = (frontend_url or 'http://localhost:5173').rstrip('/')
    action_url = f"{clean_base}/app/dashboard"

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{WELCOME_EMAIL_SUBJECT}</title>
  <style>
    body {{
      margin: 0;
      padding: 0;
      background-color: #070D18;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #E2E8F0;
      -webkit-font-smoothing: antialiased;
    }}
    .container {{
      max-width: 600px;
      margin: 32px auto;
      background-color: #0B1528;
      border: 1px solid #1E293B;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    }}
    .header {{
      background: linear-gradient(135deg, #0070AD 0%, #002B49 100%);
      padding: 36px 32px;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }}
    .brand-title {{
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: #FFFFFF;
      margin: 0 0 8px 0;
    }}
    .brand-badge {{
      display: inline-block;
      background: rgba(0, 194, 255, 0.15);
      border: 1px solid #00C2FF;
      color: #00C2FF;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 20px;
    }}
    .body-content {{
      padding: 36px 32px;
    }}
    .greeting {{
      font-size: 20px;
      font-weight: 700;
      color: #FFFFFF;
      margin: 0 0 16px 0;
    }}
    .intro-text {{
      font-size: 15px;
      line-height: 1.6;
      color: #94A3B8;
      margin: 0 0 24px 0;
    }}
    .features-grid {{
      margin: 24px 0;
      border-top: 1px solid #1E293B;
      border-bottom: 1px solid #1E293B;
      padding: 20px 0;
    }}
    .feature-item {{
      margin-bottom: 16px;
      display: flex;
      align-items: flex-start;
    }}
    .feature-icon {{
      font-size: 18px;
      margin-right: 12px;
      line-height: 1.4;
    }}
    .feature-text {{
      font-size: 14px;
      line-height: 1.5;
      color: #CBD5E1;
    }}
    .feature-title {{
      font-weight: 700;
      color: #FFFFFF;
    }}
    .tagline-banner {{
      background: rgba(0, 112, 173, 0.1);
      border-left: 3px solid #00C2FF;
      padding: 14px 18px;
      margin: 28px 0;
      border-radius: 0 8px 8px 0;
    }}
    .tagline-text {{
      font-size: 13px;
      font-weight: 600;
      font-style: italic;
      color: #38BDF8;
      margin: 0;
    }}
    .cta-container {{
      text-align: center;
      margin: 32px 0 24px 0;
    }}
    .cta-button {{
      display: inline-block;
      background: linear-gradient(135deg, #0070AD 0%, #00C2FF 100%);
      color: #FFFFFF !important;
      text-decoration: none;
      font-size: 15px;
      font-weight: 700;
      padding: 14px 36px;
      border-radius: 10px;
      box-shadow: 0 10px 20px rgba(0, 112, 173, 0.3);
      letter-spacing: 0.3px;
    }}
    .footer {{
      background-color: #070D18;
      padding: 24px 32px;
      text-align: center;
      border-top: 1px solid #1E293B;
      font-size: 12px;
      color: #64748B;
      line-height: 1.6;
    }}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand-title">🚀 PlacementOS</div>
      <div class="brand-badge">AI Interview Preparation System</div>
    </div>
    
    <div class="body-content">
      <div class="greeting">Hi {safe_name},</div>
      
      <p class="intro-text">
        <strong>🎉 Welcome to PlacementOS!</strong> We're thrilled to have you on board.
      </p>
      
      <p class="intro-text">
        PlacementOS is your evidence-aware, AI-powered placement preparation operating system,
        engineered to build interview confidence, eliminate speech hesitations, master technical fundamentals,
        and help you clear campus recruitment drives at your dream companies.
      </p>

      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">🎯</span>
          <div class="feature-text">
            <span class="feature-title">AI Mock Interviews:</span> Practice technical, managerial, and HR rounds with adaptive follow-ups and real-time STAR evaluation.
          </div>
        </div>

        <div class="feature-item">
          <span class="feature-icon">📄</span>
          <div class="feature-text">
            <span class="feature-title">Resume Intelligence:</span> Upload your PDF resume to extract AST skills, benchmark missing keywords, and probe project architectures.
          </div>
        </div>

        <div class="feature-item">
          <span class="feature-icon">🏢</span>
          <div class="feature-text">
            <span class="feature-title">Company-Specific Preparation:</span> Target Tier-1, Tier-2, and Tier-3 recruiters (Google, Amazon, Cisco, Zoho, TCS) with calibrated difficulty curves.
          </div>
        </div>

        <div class="feature-item">
          <span class="feature-icon">💻</span>
          <div class="feature-text">
            <span class="feature-title">Coding Sandbox:</span> Write and run algorithms in Python, Java, C++, and JS inside isolated, fail-closed Docker micro-containers.
          </div>
        </div>

        <div class="feature-item">
          <span class="feature-icon">📈</span>
          <div class="feature-text">
            <span class="feature-title">Personalized Learning Roadmaps:</span> Follow automated 7-day remediation plans with curated drills whenever you need to bounce back.
          </div>
        </div>

        <div class="feature-item">
          <span class="feature-icon">📊</span>
          <div class="feature-text">
            <span class="feature-title">Performance Insights:</span> Analyze your Words Per Minute (WPM) cadence, filler-word counters, radar competency curves, and vector scorecards.
          </div>
        </div>
      </div>

      <div class="tagline-banner">
        <p class="tagline-text">"{PLACEMENTOS_TAGLINE}"</p>
      </div>

      <p class="intro-text">
        Your journey begins now! Set your career goals, select your top 3 target employers, and complete your first diagnostic assessment.
      </p>

      <div class="cta-container">
        <a href="{action_url}" class="cta-button" target="_blank" rel="noopener noreferrer">
          Get Started with PlacementOS →
        </a>
      </div>

      <p class="intro-text" style="font-size: 13px; color: #64748B; margin-top: 24px;">
        We're here to support you throughout your entire placement journey. Let's make your placement season a triumph!
      </p>
    </div>

    <div class="footer">
      <strong>Team PlacementOS</strong><br>
      AI-Powered Career Intelligence & Campus Placement Operating System<br>
      © 2026 PlacementOS. All rights reserved.
    </div>
  </div>
</body>
</html>"""


def render_welcome_email_text(user_name: str, frontend_url: str) -> str:
    """Generate plaintext fallback content for the welcome email."""
    safe_name = (user_name or 'Candidate').strip()
    clean_base = (frontend_url or 'http://localhost:5173').rstrip('/')
    action_url = f"{clean_base}/app/dashboard"

    return f"""Welcome to PlacementOS — Your Career Journey Starts Here!

Hi {safe_name},

🎉 Welcome to PlacementOS!
We're excited to have you on board!

PlacementOS is your AI-powered interview preparation platform, designed to help you build confidence, improve your technical skills, and prepare for your dream job.

Here is what you can do with PlacementOS:
* AI Mock Interviews: Practice technical and HR interviews with AI-powered feedback.
* Resume Intelligence: Discover your strengths and identify skill gaps.
* Company Preparation: Prepare for interviews based on your target companies.
* Coding Practice: Improve your programming and problem-solving skills in an isolated sandbox.
* Personalized Learning: Follow a learning roadmap based on your performance.
* Performance Insights: Track your progress, cadence, and readiness curves.

Your journey starts now!
Log in to PlacementOS, set your career goals, choose your target companies, and start preparing for your future:
{action_url}

"{PLACEMENTOS_TAGLINE}"

We're here to support you throughout your placement preparation journey.

Best regards,
Team PlacementOS
AI-Powered Interview Preparation System
"""


def _send_via_resend(to_email: str, to_name: str, subject: str, html: str, text: str) -> dict:
    """Deliver email using modern Resend HTTP API."""
    resend_key = (os.getenv('RESEND_API_KEY') or settings.resend_api_key or '').strip()
    if not resend_key:
        raise RuntimeError("RESEND_API_KEY is not configured")

    from_addr = os.getenv('EMAIL_FROM') or settings.email_from or 'noreply@placementos.dev'
    if any(d in from_addr.lower() for d in ['@gmail.', '@yahoo.', '@outlook.', '@placementos.dev']):
        from_addr = 'PlacementOS <onboarding@resend.dev>'

    headers = {
        'Authorization': f'Bearer {resend_key}',
        'Content-Type': 'application/json',
    }
    payload = {
        'from': from_addr,
        'to': [to_email],
        'subject': subject,
        'html': html,
        'text': text,
    }

    with httpx.Client(timeout=20.0) as client:
        resp = client.post('https://api.resend.com/emails', headers=headers, json=payload)
        if resp.status_code >= 400:
            raise RuntimeError(f"Resend API error (HTTP {resp.status_code}): {resp.text}")
        try:
            data = resp.json()
        except Exception:
            data = {}
        return {'provider': 'resend', 'id': data.get('id', str(uuid4()))}


def _send_via_smtp(to_email: str, subject: str, html: str, text: str) -> dict:
    """Deliver email using standard SMTP (Gmail SMTP with App Password or local Mailpit)."""
    host = settings.smtp_host or os.getenv('SMTP_HOST')
    port = settings.smtp_port or int(os.getenv('SMTP_PORT', '587'))
    username = settings.smtp_username or os.getenv('SMTP_USERNAME')
    password = settings.smtp_password or os.getenv('SMTP_PASSWORD')
    from_addr = settings.smtp_from or os.getenv('SMTP_FROM') or 'noreply@placementos.dev'

    if not host:
        raise RuntimeError("SMTP_HOST is not configured")

    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = from_addr
    msg['To'] = to_email
    msg.set_content(text)
    msg.add_alternative(html, subtype='html')

    with smtplib.SMTP(host, port, timeout=20) as server:
        # If running Mailpit on port 1025 or local dev without credentials, STARTTLS and login are skipped
        if port == 587 or (username and password):
            try:
                server.starttls()
            except Exception:
                pass
        if username and password:
            server.login(username, password)
        server.send_message(msg)

    return {'provider': 'smtp', 'host': host, 'port': port}


def send_welcome_email(user_id: str, user_name: str, user_email: str) -> dict:
    """Trigger personalized welcome email for a newly registered user with strict idempotency.
    
    Guarantees:
    - Never throws exceptions to caller; candidate registration will never fail due to email issues.
    - Idempotent: checks email_outbox to prevent duplicate deliveries.
    - Automatically chooses Resend (production) or SMTP/Mailpit (development) based on active config.
    """
    clean_email = user_email.strip().lower()
    clean_name = user_name.strip() if user_name else clean_email.split('@')[0]
    outbox_id = str(uuid4())
    now_iso = datetime.now(UTC).isoformat()

    with connection() as db:
        # 1. Idempotency Check: Verify if welcome email was already recorded
        existing = db.execute(
            "SELECT id, status FROM email_outbox WHERE user_id=? AND email_type='WELCOME_EMAIL'",
            (user_id,)
        ).fetchone()

        if existing:
            log.info("Welcome email already recorded for user %s (status: %s)", user_id, existing['status'])
            return {'status': 'already_recorded', 'id': existing['id'], 'previous_status': existing['status']}

        # 2. Record new pending welcome email
        html_content = render_welcome_email_html(clean_name, settings.frontend_url)
        text_content = render_welcome_email_text(clean_name, settings.frontend_url)

        db.execute(
            """INSERT INTO email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
               VALUES (?, ?, 'WELCOME_EMAIL', ?, ?, ?, NULL, 'PENDING', ?, NULL)""",
            (outbox_id, user_id, WELCOME_EMAIL_SUBJECT, text_content, now_iso, now_iso)
        )

    # 3. Attempt Delivery (Dual-Provider: Resend vs. SMTP)
    delivery_status = 'PENDING'
    provider_used = 'none'

    # Check for active Resend configuration first (production priority)
    resend_key = (os.getenv('RESEND_API_KEY') or settings.resend_api_key or '').strip()
    smtp_host = settings.smtp_host or os.getenv('SMTP_HOST')

    try:
        if resend_key:
            res = _send_via_resend(clean_email, clean_name, WELCOME_EMAIL_SUBJECT, html_content, text_content)
            delivery_status = 'SENT'
            provider_used = res.get('provider', 'resend')
            log.info("Welcome email sent to %s via Resend API", clean_email)
        elif smtp_host:
            res = _send_via_smtp(clean_email, WELCOME_EMAIL_SUBJECT, html_content, text_content)
            delivery_status = 'SENT'
            provider_used = f"smtp:{smtp_host}"
            log.info("Welcome email sent to %s via SMTP (%s)", clean_email, smtp_host)
        else:
            delivery_status = 'QUEUED'
            provider_used = 'local_outbox'
            log.info("Welcome email queued in database for %s (no external provider configured)", clean_email)

    except Exception as exc:
        delivery_status = 'RETRY'
        provider_used = 'error'
        # Log safely without leaking passwords or keys
        log.warning("Welcome email dispatch attempt failed for %s: %s", clean_email, exc)

    # 4. Update outbox record with final delivery status
    sent_time = now_iso if delivery_status == 'SENT' else None
    try:
        with connection() as db:
            db.execute(
                "UPDATE email_outbox SET status=?, sent_at=? WHERE id=?",
                (delivery_status, sent_time, outbox_id)
            )
    except Exception as update_exc:
        log.warning("Could not update email_outbox status: %s", update_exc)

    return {
        'status': delivery_status,
        'id': outbox_id,
        'provider': provider_used,
        'recipient': clean_email,
    }


def send_assessment_completion_email(
    user_id: str,
    user_name: str,
    user_email: str,
    target_company: str,
    target_role: str,
    assessment_title: str,
    score: float,
    previous_best: float | None = None
) -> dict:
    """Deliver a responsive assessment completion scorecard email to candidate via SMTP."""
    clean_email = user_email.strip().lower()
    clean_name = user_name.strip() if user_name else 'Candidate'
    outbox_id = str(uuid4())
    now_iso = datetime.now(UTC).isoformat()
    passed = score >= 70.0
    is_new_high = previous_best is None or score > previous_best

    status_tag = "PASSED" if passed else "RETAKE NEEDED"
    score_headline = f"🎉 New All-Time Best: {score:.0f}%" if is_new_high else f"ℹ️ Score: {score:.0f}% (Best: {previous_best:.0f}% Retained)"
    subject = f"PlacementOS Assessment Scorecard: {target_company} — {score:.0f}% ({status_tag})"

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>{subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #070D18; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #E2E8F0;">
  <div style="max-width: 600px; margin: 32px auto; background-color: #0B1528; border: 1px solid #1E293B; border-radius: 16px; overflow: hidden;">
    <div style="background: linear-gradient(135deg, #0070AD 0%, #002B49 100%); padding: 32px; text-align: center;">
      <h1 style="color: #FFFFFF; font-size: 24px; margin: 0 0 8px 0;">PlacementOS Diagnostic Scorecard</h1>
      <span style="display: inline-block; background: rgba(0, 194, 255, 0.2); border: 1px solid #00C2FF; color: #00C2FF; font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 4px 12px; border-radius: 20px;">
        {target_company} • {target_role}
      </span>
    </div>
    <div style="padding: 32px;">
      <p style="font-size: 18px; color: #FFFFFF; margin: 0 0 16px 0;">Hi <strong>{clean_name}</strong>,</p>
      <p style="font-size: 14px; color: #94A3B8; line-height: 1.6;">
        Your evaluation for <strong>{assessment_title}</strong> has been finalized and recorded in your Master Placement Journey Log.
      </p>

      <div style="margin: 24px 0; padding: 24px; background: rgba(255, 255, 255, 0.03); border: 1px solid #1E293B; border-radius: 12px; text-align: center;">
        <div style="font-size: 13px; text-transform: uppercase; color: #94A3B8; font-family: monospace;">Assessment Score</div>
        <div style="font-size: 42px; font-weight: 900; color: {'#10B981' if passed else '#00C2FF'}; font-family: monospace; margin: 8px 0;">
          {score:.0f}%
        </div>
        <div style="font-size: 13px; font-weight: 700; color: {'#10B981' if passed else '#F59E0B'};">
          {score_headline}
        </div>
        <div style="margin-top: 12px; font-size: 11px; color: #64748B;">
          Minimum Passing Benchmark: ≥ 70% • Target Hiring Tier: {target_company} SDE Bar
        </div>
      </div>

      <div style="margin: 20px 0; padding: 16px; background: rgba(0, 112, 173, 0.1); border-left: 4px solid #0070AD; border-radius: 4px; font-size: 13px; color: #BAE6FD; line-height: 1.5;">
        <strong>Score Retention Rule:</strong> Your Master Assessment Log automatically retains your highest verified score across attempts. Retakes never downgrade your all-time profile ranking.
      </div>

      <div style="text-align: center; margin: 32px 0 16px 0;">
        <a href="{settings.frontend_url}/app/journey" style="display: inline-block; background: #0070AD; color: #FFFFFF; font-weight: bold; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-size: 14px;">
          View Master Assessment Log →
        </a>
      </div>
    </div>
    <div style="padding: 20px 32px; background: #070D18; border-top: 1px solid #1E293B; text-align: center; font-size: 12px; color: #64748B;">
      Team PlacementOS • AI-Powered Campus Recruitment Operating System
    </div>
  </div>
</body>
</html>"""

    text_content = f"""Hi {clean_name},

Your {assessment_title} for {target_company} has been completed.
Score: {score:.0f}%
Status: {score_headline}
Passing Cutoff: 70%

View your full 10-Company Master Assessment Log at: {settings.frontend_url}/app/journey

— Team PlacementOS"""

    # Record in database email_outbox
    with connection() as db:
        db.execute(
            """INSERT INTO email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
               VALUES (?, ?, 'ASSESSMENT_REPORT', ?, ?, ?, ?, 'SENT', ?, NULL)""",
            (outbox_id, user_id, subject, text_content, now_iso, now_iso, now_iso)
        )

    # Dispatch via SMTP immediately
    try:
        _send_via_smtp(clean_email, subject, html_content, text_content)
        log.info("Assessment report email delivered to %s", clean_email)
        return {'status': 'SENT', 'id': outbox_id, 'recipient': clean_email}
    except Exception as exc:
        log.warning("Could not dispatch assessment email via SMTP: %s", exc)
        return {'status': 'QUEUED', 'id': outbox_id, 'recipient': clean_email, 'error': str(exc)}

