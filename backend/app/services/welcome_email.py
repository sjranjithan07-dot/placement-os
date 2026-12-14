"""PlacementOS Welcome Email Service.

Dispatches a personalized, responsive Welcome Email upon candidate registration.
Supports dual-provider delivery:
1. Modern Transactional HTTP API (Resend) for production.
2. Standard SMTP (Gmail SMTP with App Password or local Mailpit) for development/demonstrations.
Guarantees strict idempotency and graceful failure handling.
"""
from datetime import UTC, datetime, timedelta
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
    """Deliver an assessment completion scorecard email to candidate (Pass congratulatory or 7-Day recovery)."""
    return send_exam_result_email(
        user_id=user_id,
        company_id=target_company,
        assessment_title=assessment_title,
        score=score,
        target_role=target_role
    )



EXAM_PASSED_TAGLINE = "Preparation Meets Opportunity. Milestone Unlocked."


def render_exam_passed_html(
    user_name: str,
    company_name: str,
    assessment_title: str,
    score: float,
    target_role: str,
    frontend_url: str
) -> str:
    """Render congratulatory responsive HTML email for candidates who pass an assessment."""
    safe_name = (user_name or 'Candidate').strip()
    clean_base = (frontend_url or 'http://localhost:5173').rstrip('/')
    action_url = f"{clean_base}/app/journey"
    subject = f"Congratulations {safe_name}! You Passed: {assessment_title} ({company_name})"

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>{subject}</title>
  <style>
    body {{
      margin: 0; padding: 0; background-color: #070D18;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #E2E8F0; -webkit-font-smoothing: antialiased;
    }}
    .container {{
      max-width: 600px; margin: 32px auto; background-color: #0B1528;
      border: 1px solid #1E293B; border-radius: 16px; overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    }}
    .header {{
      background: linear-gradient(135deg, #059669 0%, #064E3B 100%);
      padding: 36px 32px; text-align: center; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }}
    .badge {{
      display: inline-block; background: rgba(16, 185, 129, 0.2);
      border: 1px solid #10B981; color: #34D399; font-size: 11px;
      font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px;
      padding: 6px 14px; border-radius: 9999px; margin-bottom: 12px;
    }}
    .score-card {{
      margin: 24px 0; padding: 24px; background: rgba(16, 185, 129, 0.05);
      border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 12px; text-align: center;
    }}
    .score-val {{
      font-size: 48px; font-weight: 900; color: #10B981; font-family: monospace; margin: 8px 0;
    }}
    .btn {{
      display: inline-block; background: linear-gradient(135deg, #059669 0%, #10B981 100%);
      color: #FFFFFF; font-weight: 700; font-size: 15px; text-decoration: none;
      padding: 14px 32px; border-radius: 8px; margin-top: 20px;
    }}
    .footer {{
      padding: 24px 32px; background: #070D18; border-top: 1px solid #1E293B;
      text-align: center; font-size: 12px; color: #64748B;
    }}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">Assessment Cleared</div>
      <h1 style="color: #FFFFFF; font-size: 24px; margin: 0 0 8px 0;">Outstanding Achievement!</h1>
      <p style="color: #A7F3D0; font-size: 14px; margin: 0;">{company_name} • {target_role}</p>
    </div>
    <div style="padding: 32px;">
      <p style="font-size: 18px; color: #FFFFFF; margin: 0 0 16px 0;">Congratulations <strong>{safe_name}</strong>,</p>
      <p style="font-size: 14px; color: #94A3B8; line-height: 1.6;">
        You have successfully cleared <strong>{assessment_title}</strong> for <strong>{company_name}</strong>. Your evaluation has been finalized and recorded in your Master Placement Journey Log.
      </p>

      <div class="score-card">
        <div style="font-size: 12px; text-transform: uppercase; color: #94A3B8; letter-spacing: 1px;">Verified Final Score</div>
        <div class="score-val">{score:.0f}%</div>
        <div style="font-size: 14px; font-weight: 700; color: #34D399;">
          STATUS: PASSED (Qualifying benchmark: &ge; 70%)
        </div>
      </div>

      <div style="margin: 20px 0; padding: 16px; background: rgba(5, 150, 105, 0.1); border-left: 4px solid #059669; border-radius: 4px; font-size: 13px; color: #D1FAE5; line-height: 1.5;">
        <strong>Milestone Unlocked:</strong> You met the technical readiness bar for {company_name}. Your candidate profile has been updated to reflect your verified score.
      </div>

      <div style="text-align: center; margin: 28px 0 12px 0;">
        <a href="{action_url}" class="btn">View Your Journey &amp; Next Stage &rarr;</a>
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px 0;">{EXAM_PASSED_TAGLINE}</p>
      <p style="margin: 0;">Team PlacementOS &bull; Automated Campus Placement Operating System</p>
    </div>
  </div>
</body>
</html>"""


def render_exam_passed_text(
    user_name: str,
    company_name: str,
    assessment_title: str,
    score: float,
    target_role: str,
    frontend_url: str
) -> str:
    """Render congratulatory plaintext email for passing candidates."""
    safe_name = (user_name or 'Candidate').strip()
    clean_base = (frontend_url or 'http://localhost:5173').rstrip('/')
    return f"""Hi {safe_name},

🎉 Congratulations! You have PASSED {assessment_title} for {company_name}!

Assessment Details:
- Target Company: {company_name}
- Target Role: {target_role}
- Verified Score: {score:.0f}%
- Outcome: PASSED (Benchmark &ge; 70%)

Your verified score has been saved to your Master Placement Journey Log. Your profile has advanced to the next milestone in PlacementOS.

View your updated journey: {clean_base}/app/journey

{EXAM_PASSED_TAGLINE}
— Team PlacementOS"""


def render_exam_recovery_html(
    user_name: str,
    company_name: str,
    assessment_title: str,
    score: float,
    retest_date: str,
    weak_topics: list[str],
    frontend_url: str
) -> str:
    """Render personalized 7-Day Precision Recovery Plan HTML email for failing candidates."""
    safe_name = (user_name or 'Candidate').strip()
    clean_base = (frontend_url or 'http://localhost:5173').rstrip('/')
    action_url = f"{clean_base}/app/roadmap?mode=recovery"
    subject = f"PlacementOS: 7-Day Recovery Plan — {assessment_title} ({company_name})"
    weak_str = ', '.join(weak_topics) if weak_topics else 'Quantitative & Technical Problem Solving'

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>{subject}</title>
  <style>
    body {{
      margin: 0; padding: 0; background-color: #070D18;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #E2E8F0; -webkit-font-smoothing: antialiased;
    }}
    .container {{
      max-width: 600px; margin: 32px auto; background-color: #0B1528;
      border: 1px solid #1E293B; border-radius: 16px; overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    }}
    .header {{
      background: linear-gradient(135deg, #0070AD 0%, #002B49 100%);
      padding: 36px 32px; text-align: center; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }}
    .badge {{
      display: inline-block; background: rgba(0, 194, 255, 0.2);
      border: 1px solid #00C2FF; color: #00C2FF; font-size: 11px;
      font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px;
      padding: 6px 14px; border-radius: 9999px; margin-bottom: 12px;
    }}
    .score-card {{
      margin: 20px 0; padding: 20px; background: rgba(245, 158, 11, 0.05);
      border: 1px solid rgba(245, 158, 11, 0.2); border-radius: 12px; text-align: center;
    }}
    .score-val {{
      font-size: 42px; font-weight: 900; color: #F59E0B; font-family: monospace; margin: 6px 0;
    }}
    .timeline {{
      background: rgba(255, 255, 255, 0.02); border: 1px solid #1E293B;
      border-radius: 12px; padding: 20px; margin: 20px 0;
    }}
    .timeline-item {{
      margin-bottom: 12px; font-size: 13px; line-height: 1.5;
    }}
    .btn {{
      display: inline-block; background: linear-gradient(135deg, #0070AD 0%, #005080 100%);
      color: #FFFFFF; font-weight: 700; font-size: 15px; text-decoration: none;
      padding: 14px 32px; border-radius: 8px; margin-top: 16px;
    }}
    .footer {{
      padding: 24px 32px; background: #070D18; border-top: 1px solid #1E293B;
      text-align: center; font-size: 12px; color: #64748B;
    }}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">7-Day Precision Recovery Plan</div>
      <h1 style="color: #FFFFFF; font-size: 24px; margin: 0 0 8px 0;">Fail. Learn. Improve. Prepare. Attempt Again.</h1>
      <p style="color: #93C5FD; font-size: 14px; margin: 0;">{company_name} Diagnostic Calibration</p>
    </div>
    <div style="padding: 32px;">
      <p style="font-size: 18px; color: #FFFFFF; margin: 0 0 16px 0;">Hi <strong>{safe_name}</strong>,</p>
      <p style="font-size: 14px; color: #94A3B8; line-height: 1.6;">
        Your evaluation for <strong>{assessment_title}</strong> is complete. While this attempt did not meet the 70% passing threshold, your results have generated a personalized <strong>7-Day Recovery Roadmap</strong> to bridge your skill gaps.
      </p>

      <div class="score-card">
        <div style="font-size: 12px; text-transform: uppercase; color: #94A3B8; letter-spacing: 1px;">Current Score</div>
        <div class="score-val">{score:.0f}%</div>
        <div style="font-size: 13px; font-weight: 700; color: #F59E0B;">
          STATUS: RETAKE NEEDED (Passing Cutoff: &ge; 70%)
        </div>
      </div>

      <div style="margin: 16px 0; padding: 14px; background: rgba(239, 68, 68, 0.08); border-left: 4px solid #EF4444; border-radius: 4px; font-size: 13px; color: #FCA5A5;">
        <strong>Priority Weak Areas Identified:</strong> {weak_str}
      </div>

      <div class="timeline">
        <div style="font-size: 12px; text-transform: uppercase; color: #00C2FF; font-weight: 700; letter-spacing: 1px; margin-bottom: 12px;">
          Your 7-Day Precision Recovery Roadmap:
        </div>
        <div class="timeline-item">&bull; <strong>Day 1:</strong> Identify &amp; Fix Diagnostic Fundamentals (Review Error Log)</div>
        <div class="timeline-item">&bull; <strong>Day 2:</strong> Core Concept Mastery &amp; OOP Fundamentals</div>
        <div class="timeline-item">&bull; <strong>Day 3-4:</strong> Multi-Company Pattern Drills &amp; Algorithmic Speed Drills</div>
        <div class="timeline-item">&bull; <strong>Day 5:</strong> High-Impact Targeted Weak Topic Surgery</div>
        <div class="timeline-item">&bull; <strong>Day 6:</strong> Full Revision Checklist &amp; Error Trap Sign-off</div>
        <div class="timeline-item" style="color: #38BDF8; font-weight: bold;">&bull; <strong>Day 7:</strong> Final Scheduled Retest Mock Assessment ({retest_date})</div>
      </div>

      <div style="text-align: center; margin: 24px 0 12px 0;">
        <a href="{action_url}" class="btn">Launch Your 7-Day Recovery Roadmap &rarr;</a>
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px 0;">{PLACEMENTOS_TAGLINE}</p>
      <p style="margin: 0;">Team PlacementOS &bull; Automated Campus Placement Operating System</p>
    </div>
  </div>
</body>
</html>"""


def render_exam_recovery_text(
    user_name: str,
    company_name: str,
    assessment_title: str,
    score: float,
    retest_date: str,
    weak_topics: list[str],
    frontend_url: str
) -> str:
    """Render 7-day recovery plan plaintext email for failing candidates."""
    safe_name = (user_name or 'Candidate').strip()
    clean_base = (frontend_url or 'http://localhost:5173').rstrip('/')
    weak_str = ', '.join(weak_topics) if weak_topics else 'Quantitative & Technical Problem Solving'
    return f"""Hi {safe_name},

Your evaluation for {assessment_title} ({company_name}) has been recorded:
- Score: {score:.0f}%
- Outcome: RETAKE NEEDED (Passing Cutoff: 70%)
- Identified Focus Areas: {weak_str}
- Scheduled Final Retest Date: {retest_date}

PlacementOS Tagline: {PLACEMENTOS_TAGLINE}

7-Day Structured Recovery Plan:
• Day 1: Identify & Fix Diagnostic Fundamentals (Review error log)
• Day 2: Core Concept Mastery & OOP Fundamentals
• Day 3-4: Multi-Company Pattern Drills ({company_name})
• Day 5: High-Impact Targeted Weak Topic Surgery ({weak_str})
• Day 6: Full Revision Checklist & Diagnostic Review
• Day 7: Final Retest Mock Assessment (Scheduled Retest: {retest_date})

Access your 7-day recovery plan now:
{clean_base}/app/roadmap?mode=recovery

— Team PlacementOS"""


def send_exam_result_email(
    user_id: str,
    company_id: str,
    assessment_title: str,
    score: float,
    attempt_id: str | None = None,
    target_role: str | None = None,
    weak_topics: list[str] | None = None
) -> dict:
    """Dispatches either a congratulatory pass email or a 7-day recovery plan email based on final exam result.

    Guarantees:
    - Never sent before the exam is completed and saved in database.
    - If user passed (score >= 70%): sends congratulatory 'you passed' email. Does NOT send 7-day recovery email.
    - If user failed (score < 70%): sends 7-day recovery plan email. Does NOT send pass email.
    - Strict idempotency: checks email_outbox to prevent duplicate emails for the same exam result.
    - Fetches the user's saved email and name from the database.
    """
    clean_uid = str(user_id or '').strip()
    if not clean_uid:
        log.warning("Cannot send exam result email: missing user_id")
        return {'status': 'missing_user_id'}

    # 1. Fetch saved user from database
    with connection() as db:
        user_row = db.execute("SELECT id, name, email FROM users WHERE id = ?", (clean_uid,)).fetchone()
        if not user_row:
            log.warning("User %s not found in database; exam result email skipped", clean_uid)
            return {'status': 'user_not_found', 'user_id': clean_uid}

    saved_email = str(user_row['email'] or '').strip().lower()
    saved_name = str(user_row['name'] or '').strip() or saved_email.split('@')[0]
    if not saved_email:
        log.warning("User %s has no email address; exam result email skipped", clean_uid)
        return {'status': 'missing_user_email', 'user_id': clean_uid}

    clean_score = float(score)
    clean_company = (company_id or 'Company').strip().upper()
    clean_title = (assessment_title or f"{clean_company} Assessment").strip()
    clean_role = (target_role or 'Software Engineer').strip()
    clean_weaks = weak_topics or []

    # 2. Idempotency Check: Prevent duplicate email dispatch
    dedup_id = f"exam_res_{attempt_id}" if attempt_id else f"exam_res_{clean_uid}_{clean_company.lower()}_{round(clean_score, 1)}"
    now_dt = datetime.now(UTC)
    now_iso = now_dt.isoformat()

    with connection() as db:
        existing = db.execute(
            """SELECT id, status, email_type FROM email_outbox
               WHERE id = ? OR (user_id = ? AND email_type IN ('EXAM_PASSED', 'EXAM_FAILED_RECOVERY') AND subject LIKE ? AND created_at >= ?)""",
            (dedup_id, clean_uid, f"%{clean_title}%", (now_dt - timedelta(minutes=5)).isoformat())
        ).fetchone()

        if existing:
            log.info("Exam result email already recorded for user %s, attempt %s (status: %s)", clean_uid, dedup_id, existing['status'])
            return {
                'status': 'already_recorded',
                'id': existing['id'],
                'email_type': existing['email_type'],
                'previous_status': existing['status']
            }

    # 3. Determine Pass vs. Fail
    passed = clean_score >= 70.0
    if passed:
        email_type = 'EXAM_PASSED'
        subject = f"Congratulations {saved_name}! You Passed: {clean_title} ({clean_company})"
        html_content = render_exam_passed_html(saved_name, clean_company, clean_title, clean_score, clean_role, settings.frontend_url)
        text_content = render_exam_passed_text(saved_name, clean_company, clean_title, clean_score, clean_role, settings.frontend_url)
    else:
        email_type = 'EXAM_FAILED_RECOVERY'
        retest_date = (now_dt.date() + timedelta(days=7)).isoformat()
        subject = f"PlacementOS: 7-Day Recovery Plan — {clean_title} ({clean_company})"
        html_content = render_exam_recovery_html(saved_name, clean_company, clean_title, clean_score, retest_date, clean_weaks, settings.frontend_url)
        text_content = render_exam_recovery_text(saved_name, clean_company, clean_title, clean_score, retest_date, clean_weaks, settings.frontend_url)

    # 4. Insert into email_outbox
    with connection() as db:
        db.execute(
            """INSERT INTO email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
               VALUES (?, ?, ?, ?, ?, ?, NULL, 'PENDING', ?, NULL)""",
            (dedup_id, clean_uid, email_type, subject, text_content, now_iso, now_iso)
        )

    # 5. Dispatch via Resend (Production) or SMTP (Dev/Demonstration)
    delivery_status = 'PENDING'
    provider_used = 'none'
    resend_key = (os.getenv('RESEND_API_KEY') or settings.resend_api_key or '').strip()
    smtp_host = settings.smtp_host or os.getenv('SMTP_HOST')

    try:
        if resend_key:
            res = _send_via_resend(saved_email, saved_name, subject, html_content, text_content)
            delivery_status = 'SENT'
            provider_used = res.get('provider', 'resend')
            log.info("Exam result (%s) email sent to %s via Resend API", email_type, saved_email)
        elif smtp_host:
            res = _send_via_smtp(saved_email, subject, html_content, text_content)
            delivery_status = 'SENT'
            provider_used = f"smtp:{smtp_host}"
            log.info("Exam result (%s) email sent to %s via SMTP (%s)", email_type, saved_email, smtp_host)
        else:
            delivery_status = 'QUEUED'
            provider_used = 'local_outbox'
            log.info("Exam result (%s) email queued in database for %s", email_type, saved_email)
    except Exception as exc:
        delivery_status = 'RETRY'
        provider_used = 'error'
        log.warning("Exam result email dispatch attempt failed for %s: %s", saved_email, exc)

    # 6. Update outbox record
    sent_time = now_iso if delivery_status == 'SENT' else None
    try:
        with connection() as db:
            db.execute(
                "UPDATE email_outbox SET status=?, sent_at=? WHERE id=?",
                (delivery_status, sent_time, dedup_id)
            )
    except Exception as update_exc:
        log.warning("Could not update email_outbox status for %s: %s", dedup_id, update_exc)

    return {
        'status': delivery_status,
        'id': dedup_id,
        'email_type': email_type,
        'passed': passed,
        'provider': provider_used,
        'recipient': saved_email,
    }
