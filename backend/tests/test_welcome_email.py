import unittest
import tempfile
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

class WelcomeEmailAndExamNotificationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_db = tempfile.NamedTemporaryFile(suffix='.db', delete=False)
        cls.temp_db.close()
        object.__setattr__(settings, 'database_path', cls.temp_db.name)
        object.__setattr__(settings, 'database_url', '')
        init_db()
        cls.client = TestClient(app)

    @classmethod
    def tearDownClass(cls):
        cls.client.close()
        if os.path.exists(cls.temp_db.name):
            try: os.unlink(cls.temp_db.name)
            except OSError: pass



    def test_welcome_email_content_rendering(self):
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


    def test_onboarding_completion_triggers_welcome_email_and_outbox_record(self):
        """Verify that welcome email is dispatched only AFTER candidate completes 6-step calibration onboarding."""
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
        token = res.json()["data"]["token"]

        # Before completing onboarding: verify NO welcome email in outbox yet
        with connection() as db:
            pre_row = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
                (user_id,)
            ).fetchone()
        assert pre_row is None, "Welcome email should not be sent before completing onboarding"

        # Complete the 6-step onboarding calibration
        finish_res = client.put(
            "/api/profile",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "name": test_name,
                "targetRole": "Software Engineer",
                "targetCompanies": ["Google", "Amazon"],
                "onboarding_completed": True,
                "onboarding_step": 6
            }
        )
        assert finish_res.status_code == 200

        # Verify outbox record
        with connection() as db:
            row = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
                (user_id,)
            ).fetchone()

        assert row is not None, "Welcome email was not recorded in email_outbox upon completing onboarding"
        assert row["email_type"] == "WELCOME_EMAIL"
        assert row["subject"] == WELCOME_EMAIL_SUBJECT
        assert row["status"] in ("SENT", "QUEUED", "RETRY")


    def test_login_does_not_send_another_welcome_email(self):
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
        token = reg_res.json()["data"]["token"]

        # Complete onboarding so candidate receives initial welcome email
        finish_res = client.put(
            "/api/profile",
            headers={"Authorization": f"Bearer {token}"},
            json={"onboarding_completed": True, "onboarding_step": 6}
        )
        assert finish_res.status_code == 200

        # Count outbox records after onboarding completion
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


    def test_idempotency_prevents_duplicate_deliveries(self):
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


    def test_failure_handling_records_retry_without_breaking_onboarding(self):
        """Verify SMTP/API failures are safely recorded as RETRY and never break candidate onboarding or profile save."""
        init_db()
        unique_suffix = uuid4().hex[:8]
        test_email = f"fail_safe_{unique_suffix}@example.com"
        test_name = f"FailSafe User {unique_suffix}"
        test_password = "Password@123"

        res = client.post("/api/auth/register", json={
            "name": test_name,
            "email": test_email,
            "password": test_password,
        })
        assert res.status_code == 201
        token = res.json()["data"]["token"]
        user_id = res.json()["data"]["user"]["id"]

        # Force simulated failure during provider dispatch
        with patch.dict(os.environ, {"RESEND_API_KEY": "re_dummy_test_key"}), \
             patch("app.services.welcome_email._send_via_resend", side_effect=RuntimeError("Simulated Resend API Timeout")):

            finish_res = client.put(
                "/api/profile",
                headers={"Authorization": f"Bearer {token}"},
                json={"onboarding_completed": True, "onboarding_step": 6}
            )
            assert finish_res.status_code == 200, "Onboarding should not crash when email provider fails"

            # Check that outbox recorded failure status as RETRY
            with connection() as db:
                outbox_row = db.execute(
                    "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
                    (user_id,)
                ).fetchone()
                assert outbox_row is not None
                assert outbox_row["status"] == "RETRY", f"Expected RETRY status on failure, got {outbox_row['status']}"


    def test_exam_passed_sends_congratulations_and_no_recovery_email(self):
        """Candidates who pass an exam (score >= 70%) receive congratulatory email and NO recovery email."""
        init_db()
        unique_suffix = uuid4().hex[:8]
        test_email = f"pass_student_{unique_suffix}@example.com"
        test_name = f"Passing Student {unique_suffix}"
        test_password = "Password@123"

        # Register candidate
        reg_res = client.post("/api/auth/register", json={
            "name": test_name,
            "email": test_email,
            "password": test_password,
        })
        assert reg_res.status_code == 201
        user_id = reg_res.json()["data"]["user"]["id"]
        token = reg_res.json()["data"]["token"]

        # Before completion: verify NO exam result email exists yet
        with connection() as db:
            pre_exam_emails = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type IN ('EXAM_PASSED', 'EXAM_FAILED_RECOVERY')",
                (user_id,)
            ).fetchall()
        assert len(pre_exam_emails) == 0, "No result email should exist before exam completion"

        # Submit passing exam attempt (Score: 85%)
        submit_res = client.post(
            "/api/history/submit-attempt",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "company_id": "google",
                "job_role_id": "software_engineer",
                "assessment_type": "TECHNICAL_ASSESSMENT",
                "assessment_title": "Google Technical Assessment - Round 1",
                "score": 85.0,
                "max_score": 100.0,
                "duration_seconds": 1200,
                "topic_breakdown": {"Data Structures": 90.0, "Algorithms": 80.0},
                "weak_topics": [],
                "strengths": ["Data Structures", "Algorithms"],
                "ai_feedback": "Passed with high distinction."
            }
        )
        assert submit_res.status_code == 200, f"Submit attempt failed: {submit_res.text}"

        # Verify outbox: must have EXAM_PASSED, and MUST NOT have EXAM_FAILED_RECOVERY
        with connection() as db:
            passed_email = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'EXAM_PASSED'",
                (user_id,)
            ).fetchone()

            recovery_email = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'EXAM_FAILED_RECOVERY'",
                (user_id,)
            ).fetchone()

        assert passed_email is not None, "Passing exam did not record an EXAM_PASSED email in email_outbox"
        assert "Congratulations" in passed_email["subject"] or "Passed" in passed_email["subject"]
        assert "85%" in passed_email["body"] or "85" in passed_email["body"]
        assert recovery_email is None, "A candidate who passed must NOT receive a seven-day recovery plan email!"


    def test_exam_failed_sends_recovery_plan_and_no_pass_email(self):
        """Candidates who fail an exam (score < 70%) receive 7-day recovery plan email and NO pass email."""
        init_db()
        unique_suffix = uuid4().hex[:8]
        test_email = f"fail_student_{unique_suffix}@example.com"
        test_name = f"Failing Student {unique_suffix}"
        test_password = "Password@123"

        reg_res = client.post("/api/auth/register", json={
            "name": test_name,
            "email": test_email,
            "password": test_password,
        })
        assert reg_res.status_code == 201
        user_id = reg_res.json()["data"]["user"]["id"]
        token = reg_res.json()["data"]["token"]

        # Submit failing exam attempt (Score: 52%)
        submit_res = client.post(
            "/api/history/submit-attempt",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "company_id": "amazon",
                "job_role_id": "software_engineer",
                "assessment_type": "TECHNICAL_ASSESSMENT",
                "assessment_title": "Amazon Technical Assessment - Round 1",
                "score": 52.0,
                "max_score": 100.0,
                "duration_seconds": 1800,
                "topic_breakdown": {"System Design": 40.0, "Dynamic Programming": 45.0},
                "weak_topics": ["System Design", "Dynamic Programming"],
                "strengths": ["Basic Syntax"],
                "ai_feedback": "Benchmark not met. 7-day recovery roadmap recommended."
            }
        )
        assert submit_res.status_code == 200, f"Submit attempt failed: {submit_res.text}"

        # Verify outbox: must have EXAM_FAILED_RECOVERY, and MUST NOT have EXAM_PASSED
        with connection() as db:
            recovery_email = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'EXAM_FAILED_RECOVERY'",
                (user_id,)
            ).fetchone()

            passed_email = db.execute(
                "SELECT * FROM email_outbox WHERE user_id = ? AND email_type = 'EXAM_PASSED'",
                (user_id,)
            ).fetchone()

        assert recovery_email is not None, "Failing exam did not record an EXAM_FAILED_RECOVERY email in email_outbox"
        assert "Recovery Plan" in recovery_email["subject"] or "PlacementOS" in recovery_email["subject"]
        assert "Fail. Learn. Improve. Prepare. Attempt Again." in recovery_email["body"]
        assert passed_email is None, "A candidate who failed must NOT receive a congratulatory pass email!"


    def test_duplicate_exam_result_submission_does_not_duplicate_emails(self):
        """Resubmitting the same exam result or re-processing must not create duplicate outbox emails."""
        init_db()
        unique_suffix = uuid4().hex[:8]
        test_email = f"dedup_student_{unique_suffix}@example.com"
        test_name = f"Dedup Student {unique_suffix}"
        test_password = "Password@123"

        reg_res = client.post("/api/auth/register", json={
            "name": test_name,
            "email": test_email,
            "password": test_password,
        })
        assert reg_res.status_code == 201
        user_id = reg_res.json()["data"]["user"]["id"]

        from app.services.welcome_email import send_exam_result_email

        attempt_id = f"sess_test_{unique_suffix}"

        # First trigger: saves attempt and queues email
        first_res = send_exam_result_email(
            user_id=user_id,
            company_id="microsoft",
            assessment_title="Microsoft Coding Assessment",
            score=92.0,
            attempt_id=attempt_id,
            target_role="Software Engineer"
        )
        assert first_res["status"] in ("SENT", "QUEUED", "RETRY")
        assert first_res["passed"] is True

        # Count outbox records: should be 1
        with connection() as db:
            count_first = db.execute(
                "SELECT COUNT(*) as cnt FROM email_outbox WHERE user_id = ? AND email_type = 'EXAM_PASSED'",
                (user_id,)
            ).fetchone()["cnt"]
        assert count_first == 1

        # Second trigger with exact same attempt_id: must detect duplicate and return already_recorded
        second_res = send_exam_result_email(
            user_id=user_id,
            company_id="microsoft",
            assessment_title="Microsoft Coding Assessment",
            score=92.0,
            attempt_id=attempt_id,
            target_role="Software Engineer"
        )
        assert second_res["status"] == "already_recorded"

        # Count outbox records: MUST STILL be exactly 1
        with connection() as db:
            count_final = db.execute(
                "SELECT COUNT(*) as cnt FROM email_outbox WHERE user_id = ? AND email_type = 'EXAM_PASSED'",
                (user_id,)
            ).fetchone()["cnt"]
        assert count_final == 1, f"Expected exactly 1 email record, found {count_final}"


    def test_unauthenticated_notification_endpoints_rejected(self):
        """Public endpoints without authentication must return 401."""
        # 1. Unauthenticated task-completion-email
        res1 = client.post("/api/institutional/notifications/task-completion-email", json={
            "userEmail": "victim@example.com",
            "targetCompany": "google",
            "assessmentTitle": "Spam Exam",
            "score": 100.0
        })
        assert res1.status_code == 401

        # 2. Unauthenticated welcome-email
        res2 = client.post("/api/institutional/notifications/welcome-email", json={
            "userId": "some-id",
            "userEmail": "victim@example.com"
        })
        assert res2.status_code == 401


    def test_candidate_cannot_dispatch_email_for_different_user(self):
        """An authenticated candidate cannot supply an arbitrary third-party email to send spam."""
        init_db()
        unique_suffix = uuid4().hex[:8]
        test_email = f"legit_{unique_suffix}@example.com"
        reg_res = client.post("/api/auth/register", json={
            "name": "Legit User",
            "email": test_email,
            "password": "Password@123",
        })
        assert reg_res.status_code == 201
        token = reg_res.json()["data"]["token"]

        # Candidate attempts to send welcome-email to a third-party victim
        res = client.post(
            "/api/institutional/notifications/welcome-email",
            headers={"Authorization": f"Bearer {token}"},
            json={"userId": "some-id", "userEmail": "victim_target@example.com"}
        )
        assert res.status_code == 403, f"Expected 403 Forbidden, got {res.status_code}"


if __name__ == '__main__':
    unittest.main()