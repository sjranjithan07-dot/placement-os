"""Tests for PlacementOS Welcome Email Service and Registration Flow.

Verifies:
1. Branded HTML and plaintext rendering (personalization, tagline, feature set, CTA).
2. Registration triggers welcome email creation in email_outbox.
3. Ordinary login does NOT duplicate or re-trigger welcome emails.
4. Idempotency prevents duplicate outbox entries on retry or repeated calls.
5. Delivery failure handling: marks record as RETRY without breaking user registration or deleting accounts.
"""
from datetime import UTC, datetime
import os
import sys
from unittest.mock import MagicMock, patch
from uuid import uuid4
from fastapi.testclient import TestClient

# Ensure backend directory is in path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.main import app
from app.core.config import settings
from app.database import connection, init_db
from app.services.welcome_email import (
    WELCOME_EMAIL_SUBJECT,
    PLACEMENTOS_TAGLINE,
    render_welcome_email_html,
    render_welcome_email_text,
    send_welcome_email,
)

client = TestClient(app)


def test_welcome_email_content_rendering():
    """Verify HTML and plaintext templates include branding, features, and official tagline."""
    name = "Ranjithan S"
    frontend_url = "http://localhost:5173"

    html = render_welcome_email_html(name, frontend_url)
    text = render_welcome_email_text(name, frontend_url)

    # Personalization & branding
    assert "Hi Ranjithan S" in html
    assert "Hi Ranjithan S" in text
    assert WELCOME_EMAIL_SUBJECT in html
    assert "PlacementOS" in html

    # Official tagline
    assert PLACEMENTOS_TAGLINE in html
    assert PLACEMENTOS_TAGLINE in text

    # Core PlacementOS capability highlights
    for feature in [
        "AI Mock Interviews",
        "Resume Intelligence",
        "Preparation",
        "Coding",
        "Personalized Learning",
        "Performance Insights",
    ]:
        assert feature in html, f"Feature '{feature}' missing from HTML welcome email"
        assert feature in text, f"Feature '{feature}' missing from text welcome email"

    # CTA Button / URL
    assert "http://localhost:5173/app/dashboard" in html
    assert "http://localhost:5173/app/dashboard" in text


def test_registration_triggers_welcome_email_and_outbox_record():
    """Verify that candidate registration automatically records a welcome email in email_outbox."""
    init_db()
    unique_suffix = uuid4().hex[:8]
    test_email = f"candidate_{unique_suffix}@example.com"
    test_name = f"Candidate {unique_suffix}"
    test_password = "Password@123"

    res = client.post("/api/auth/register", json={
        "name": test_name,
        "email": test_email,
        "password": test_password,
    })
    assert res.status_code == 201, f"Registration failed: {res.text}"
    user_data = res.json()["data"]["user"]
    user_id = user_data["id"]

    # Verify outbox record
    with connection() as db:
        row = db.execute(
            "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
            (user_id,)
        ).fetchone()

    assert row is not None, "Welcome email was not recorded in email_outbox upon registration"
    assert row["email_type"] == "WELCOME_EMAIL"
    assert row["subject"] == WELCOME_EMAIL_SUBJECT
    assert row["status"] in ("SENT", "QUEUED", "RETRY")


def test_login_does_not_send_another_welcome_email():
    """Verify that subsequent logins do NOT duplicate the welcome email."""
    init_db()
    unique_suffix = uuid4().hex[:8]
    test_email = f"candidate_login_{unique_suffix}@example.com"
    test_name = f"Login User {unique_suffix}"
    test_password = "Password@123"

    # 1. Register candidate
    reg_res = client.post("/api/auth/register", json={
        "name": test_name,
        "email": test_email,
        "password": test_password,
    })
    assert reg_res.status_code == 201
    user_id = reg_res.json()["data"]["user"]["id"]

    # Count outbox records after registration
    with connection() as db:
        initial_count = db.execute(
            "SELECT COUNT(*) as cnt FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
            (user_id,)
        ).fetchone()["cnt"]
    assert initial_count == 1

    # 2. Login candidate multiple times
    for _ in range(3):
        login_res = client.post("/api/auth/login", json={
            "email": test_email,
            "password": test_password,
        })
        assert login_res.status_code == 200

    # 3. Verify count is still exactly 1
    with connection() as db:
        final_count = db.execute(
            "SELECT COUNT(*) as cnt FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
            (user_id,)
        ).fetchone()["cnt"]

    assert final_count == 1, f"Expected 1 welcome email, but found {final_count} after logins"


def test_idempotency_prevents_duplicate_deliveries():
    """Verify send_welcome_email returns 'already_recorded' when invoked repeatedly."""
    init_db()
    unique_id = str(uuid4())
    test_email = f"idempotent_{unique_id[:8]}@example.com"

    # First trigger
    first_res = send_welcome_email(unique_id, "Idempotent Candidate", test_email)
    assert first_res["status"] in ("SENT", "QUEUED", "RETRY")

    # Second trigger for identical user
    second_res = send_welcome_email(unique_id, "Idempotent Candidate", test_email)
    assert second_res["status"] == "already_recorded"
    assert second_res["id"] == first_res["id"]

    # Verify only 1 entry exists in database
    with connection() as db:
        count = db.execute(
            "SELECT COUNT(*) as cnt FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
            (unique_id,)
        ).fetchone()["cnt"]
    assert count == 1


def test_failure_handling_records_retry_without_breaking_registration():
    """Verify SMTP/API failures are safely recorded as RETRY and never break candidate account creation."""
    init_db()
    unique_suffix = uuid4().hex[:8]
    test_email = f"fail_safe_{unique_suffix}@example.com"
    test_name = f"FailSafe User {unique_suffix}"
    test_password = "Password@123"

    # Force simulated failure during provider dispatch
    with patch.dict(os.environ, {"RESEND_API_KEY": "re_dummy_test_key"}), \
         patch("app.services.welcome_email._send_via_resend", side_effect=RuntimeError("Simulated Resend API Timeout")):

        res = client.post("/api/auth/register", json={
            "name": test_name,
            "email": test_email,
            "password": test_password,
        })

        # Registration must still succeed!
        assert res.status_code == 201, "Registration should not crash when email provider fails"
        user_id = res.json()["data"]["user"]["id"]

        # Check that user account was created and persisted
        with connection() as db:
            user_row = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
            assert user_row is not None, "Candidate account must be preserved even if email fails"

            # Check that outbox recorded failure status as RETRY
            outbox_row = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
                (user_id,)
            ).fetchone()
            assert outbox_row is not None
            assert outbox_row["status"] == "RETRY", f"Expected RETRY status on failure, got {outbox_row['status']}"
