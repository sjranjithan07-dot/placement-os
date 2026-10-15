"""
Regression test suite for PlacementOS security & performance audit fixes.

Tests:
1. Assessment submission endpoint (POST /api/assessments/submit)
2. Best vs. latest score preservation in attempt history
3. Production database fail-explicit behavior (no silent fallback to SQLite)
4. Coding engine genuine starter templates (no pre-solved hardcoded outputs)
5. Secret exposure prevention verification
"""
import os
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.database import connection, init_db, PostgresConnectionPool
from backend.app.main import app
from backend.app.routers.coding_engine import DEFAULT_PROBLEMS
from backend.app.services.attempt_history import get_company_attempts_history


class AuditFixesVerificationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.database = tempfile.NamedTemporaryFile(suffix='.db', delete=False)
        cls.database.close()
        object.__setattr__(settings, 'database_path', cls.database.name)
        object.__setattr__(settings, 'database_url', '')
        init_db()
        cls.client = TestClient(app)

    @classmethod
    def tearDownClass(cls):
        cls.client.close()
        if os.path.exists(cls.database.name):
            os.unlink(cls.database.name)

    def setUp(self):
        self.student_email = f"student-audit-{uuid4().hex[:8]}@easwari.ac.in"
        res = self.client.post('/api/auth/register', json={
            'name': 'Audit Test Candidate',
            'email': self.student_email,
            'password': 'StrongPassword!2026'
        }).json()['data']
        self.student_token = res['token']
        self.student_id = res['user']['id']
        self.headers = {'Authorization': f'Bearer {self.student_token}'}

    # -------------------------------------------------------------------------
    # 1. ASSESSMENT SUBMISSION ENDPOINT (POST /api/assessments/submit)
    # -------------------------------------------------------------------------
    def test_assessment_submit_persists_and_updates_readiness(self):
        """POST /api/assessments/submit must persist scores, return status 200, and update readiness."""
        payload = {
            'companyId': 'tcs',
            'roleId': 'ninja',
            'roundId': 'round-1',
            'score': 88.0,
            'topicScores': {'Numerical Ability': 90.0, 'Verbal Ability': 85.0},
            'timeSeconds': 1200
        }
        res = self.client.post('/api/assessments/submit', json=payload, headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()['data']
        self.assertTrue(data['success'])
        self.assertEqual(data['score'], 88.0)
        self.assertIn('newReadiness', data)
        self.assertGreaterEqual(data['newReadiness'], 0)

        # Check database persistence
        with connection() as db:
            row = db.execute('SELECT * FROM attempts WHERE user_id=? ORDER BY created_at DESC LIMIT 1', (self.student_id,)).fetchone()
            self.assertIsNotNone(row)
            self.assertEqual(row['score'], 88.0)

    def test_earlier_attempts_preserved_and_best_score_calculated(self):
        """Submitting multiple attempts must preserve history and independently calculate best and latest scores."""
        # First attempt: Score 92
        self.client.post('/api/assessments/submit', json={
            'companyId': 'zoho',
            'roleId': 'software-developer',
            'roundId': 'round-1',
            'score': 92.0,
            'topicScores': {'Aptitude': 92.0},
            'timeSeconds': 900
        }, headers=self.headers)

        # Second attempt (lower score): Score 65
        self.client.post('/api/assessments/submit', json={
            'companyId': 'zoho',
            'roleId': 'software-developer',
            'roundId': 'round-1',
            'score': 65.0,
            'topicScores': {'Aptitude': 65.0},
            'timeSeconds': 950
        }, headers=self.headers)

        history = get_company_attempts_history(self.student_id, company_id='zoho')
        summary = history['summary']
        self.assertGreaterEqual(summary['total_attempts'], 2)
        # Best score should be preserved as 92.0, while latest score should be 65.0
        self.assertEqual(summary['best_score'], 92.0)
        self.assertEqual(summary['latest_score'], 65.0)

    # -------------------------------------------------------------------------
    # 2. DATABASE CONFIGURATION & FAIL-EXPLICIT BEHAVIOR
    # -------------------------------------------------------------------------
    def test_production_postgresql_failure_raises_explicit_runtime_error(self):
        """If PostgreSQL is configured but unreachable in production, connection() must raise RuntimeError."""
        old_url = settings.database_url
        try:
            # Set unreachable PostgreSQL DSN
            object.__setattr__(settings, 'database_url', 'postgresql://invalid_user:invalid_pass@127.0.0.1:54329/nonexistent')
            with patch.dict(os.environ, {'ALLOW_SQLITE_FALLBACK': 'false'}):
                with self.assertRaises(RuntimeError) as ctx:
                    with connection():
                        pass
                self.assertIn('Production database connection failed', str(ctx.exception))
                self.assertIn('Silent fallback to SQLite is disabled', str(ctx.exception))
        finally:
            object.__setattr__(settings, 'database_url', old_url)

    def test_explicit_sqlite_fallback_allowed_when_flag_enabled(self):
        """When ALLOW_SQLITE_FALLBACK=true is explicitly set, fallback to SQLite is permitted for local dev."""
        old_url = settings.database_url
        try:
            object.__setattr__(settings, 'database_url', 'postgresql://invalid_user:invalid_pass@127.0.0.1:54329/nonexistent')
            with patch.dict(os.environ, {'ALLOW_SQLITE_FALLBACK': 'true'}):
                with connection() as db:
                    # Should succeed with SQLite fallback
                    row = db.execute('SELECT 1 as val').fetchone()
                    self.assertEqual(row['val'], 1)
        finally:
            object.__setattr__(settings, 'database_url', old_url)

    # -------------------------------------------------------------------------
    # 3. CODING STARTER TEMPLATES INTEGRITY
    # -------------------------------------------------------------------------
    def test_coding_starter_templates_do_not_contain_hardcoded_solutions(self):
        """Problems P1024, P1025, P1026, P1027 starter templates must be skeletons, not pre-solved outputs."""
        for p in DEFAULT_PROBLEMS:
            starter_code = p['starter_code']
            for lang, code in starter_code.items():
                # Problem P1025 (Valid Parentheses) previously had 'print("true")'
                self.assertNotIn('print("true")', code, f"Problem {p['id']} ({lang}) contains hardcoded print('true')!")
                # Must contain TODO markers guiding student implementation
                self.assertIn('TODO', code, f"Problem {p['id']} ({lang}) is missing TODO boilerplate!")

    # -------------------------------------------------------------------------
    # 4. EXPOSED SECRET PREVENTION IN FRONTEND SOURCE
    # -------------------------------------------------------------------------
    def test_no_hardcoded_keys_in_copilot_service(self):
        """Frontend placementCopilotService.ts must have empty DEFAULT_BOT_API_KEY and no active keys."""
        import re
        copilot_service_path = os.path.join(
            os.path.dirname(__file__), '..', '..', 'src', 'services', 'placementCopilotService.ts'
        )
        if os.path.exists(copilot_service_path):
            with open(copilot_service_path, 'r', encoding='utf-8') as f:
                content = f.read()
            self.assertIn("DEFAULT_BOT_API_KEY = ''", content)
            self.assertNotIn("AQ.Ab8RN6Ll", content)
            # Ensure no live Groq token (gsk_ followed by 20+ alphanumerics)
            self.assertIsNone(re.search(r"gsk_[A-Za-z0-9]{20,}", content))
            # Ensure no live Gemini token (AIza followed by 20+ alphanumerics or AQ. followed by 20+ chars)
            self.assertIsNone(re.search(r"AIza[A-Za-z0-9_\-]{20,}", content))
            self.assertIsNone(re.search(r"AQ\.[A-Za-z0-9_\-]{20,}", content))


if __name__ == '__main__':
    unittest.main()
