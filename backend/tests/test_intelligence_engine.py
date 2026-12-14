"""PlacementOS Unified Intelligence Engine Integration Tests.

Validates the full student journey loop:
Dashboard -> Diagnostic Assessment -> Skill Gap Analysis ->
Adaptive Roadmap -> Practice Hub -> Reassessment Engine ->
Score Delta Comparison -> Progress Telemetry.
"""
import os
import tempfile
import unittest
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.database import connection, init_db, load
from backend.app.main import app


class IntelligenceEngineTests(unittest.TestCase):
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
        self.student_email = f"candidate-{uuid4().hex[:8]}@placementos.local"
        res = self.client.post('/api/auth/register', json={
            'name': 'Priya S',
            'email': self.student_email,
            'password': 'SecureCandidate2026!'
        }).json()['data']
        self.student_token = res['token']
        self.student_id = res['user']['id']
        self.headers = {'Authorization': f'Bearer {self.student_token}'}

    # 1. Authorization Enforcement
    def test_student_authorization_enforced(self):
        """Unauthenticated requests must be rejected with 401."""
        endpoints = [
            '/api/assessments/summary',
            '/api/skills/gaps',
            '/api/skills/profile',
            '/api/roadmap',
            '/api/reassessments',
            '/api/analytics/telemetry',
            '/api/recovery-roadmap/current'
        ]
        for ep in endpoints:
            res = self.client.get(ep)
            self.assertEqual(res.status_code, 401, f"Endpoint {ep} must require authentication.")

    # 2. Fresh Student Onboarding Empty State
    def test_fresh_student_onboarding_state(self):
        """Fresh candidate with zero attempts must receive friendly, non-crashing baseline defaults."""
        summary = self.client.get('/api/assessments/summary', headers=self.headers).json()['data']
        self.assertEqual(summary['overallReadiness'], 0)
        self.assertEqual(summary['completedRounds'], 0)

        telemetry = self.client.get('/api/analytics/telemetry', headers=self.headers).json()['data']
        self.assertFalse(telemetry['hasAttempts'])
        self.assertEqual(telemetry['kpis']['totalAttempts'], 0)

        reassessments = self.client.get('/api/reassessments', headers=self.headers).json()['data']
        self.assertEqual(reassessments['totalDrillsCompleted'], 0)
        self.assertEqual(reassessments['initialReadiness'], 0)

    # 3. Assessment Submission & Score Calculation
    def test_assessment_submission_and_persistence(self):
        """Submitting an assessment must calculate score, persist attempt, and update student readiness."""
        payload = {
            'companyId': 'tcs',
            'roleId': 'sde_campus',
            'roundId': 'round-1',
            'score': 74.0,
            'topicScores': {
                'Quantitative Aptitude': 60.0,
                'Logical Reasoning': 80.0,
                'Verbal Ability': 75.0,
                'Data Interpretation': 82.0
            },
            'timeSeconds': 1750
        }
        res = self.client.post('/api/assessments/submit', json=payload, headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()['data']
        self.assertTrue(data['success'])
        self.assertEqual(data['score'], 74.0)
        self.assertEqual(data['newReadiness'], 74)

        # Verify SQLite attempts record
        with connection() as db:
            row = db.execute('SELECT * FROM attempts WHERE user_id=?', (self.student_id,)).fetchone()
            self.assertIsNotNone(row)
            self.assertEqual(row['score'], 74.0)

    # 4. Skill Gap Updates from Assessment Data
    def test_skill_gap_updates_from_real_attempts(self):
        """Submitting assessment should populate skill profile and gaps based on verified attempt breakdown."""
        self.client.post('/api/assessments/submit', json={
            'roundId': 'round-1',
            'score': 62.0,
            'topicScores': {
                'Quantitative': 50.0,
                'Logic': 65.0,
                'Verbal': 70.0
            },
            'timeSeconds': 1500
        }, headers=self.headers)

        res = self.client.get('/api/skills/profile', headers=self.headers)
        self.assertEqual(res.status_code, 200)
        skills = res.json()['data']
        self.assertTrue(len(skills) > 0)

        gaps_res = self.client.get('/api/skills/gaps', headers=self.headers)
        self.assertEqual(gaps_res.status_code, 200)
        gaps = gaps_res.json()['data']
        # Aptitude target is 72, user achieved average around 57.5, so gap must be identified
        self.assertTrue(any(g['skillName'] == 'Aptitude' for g in gaps))

    # 5. Roadmap Calibration from Real Attempts
    def test_roadmap_calibrated_from_real_attempts(self):
        """Active recovery roadmap must calibrate using the candidate's real assessment attempts."""
        self.client.post('/api/assessments/submit', json={
            'roundId': 'round-1',
            'score': 54.0,
            'topicScores': {
                'Quantitative Aptitude': 45.0,
                'Java Programming': 40.0,
                'DBMS': 75.0
            },
            'timeSeconds': 1800
        }, headers=self.headers)

        res = self.client.get('/api/recovery-roadmap/current', headers=self.headers)
        self.assertEqual(res.status_code, 200)
        roadmap = res.json()['data']
        self.assertTrue(roadmap.get('is_calibrated_from_real_attempts'))
        self.assertEqual(len(roadmap['days']), 7)
        # Verify Day 1 has concrete tasks with completion criteria
        day1 = roadmap['days'][0]
        self.assertTrue(len(day1['tasks']) >= 4)
        self.assertIn('checkpoint', day1)

    # 6. Practice Task Completion Persistence
    def test_roadmap_task_toggle_persistence(self):
        """Toggling task completion in the adaptive roadmap must persist."""
        # Each test gets a fresh candidate, so create the failed attempt that
        # activates the roadmap before checking task persistence.
        self.client.post('/api/assessments/submit', json={
            'roundId': 'round-1',
            'score': 54.0,
            'topicScores': {'Quantitative Aptitude': 45.0, 'Java Programming': 40.0},
            'timeSeconds': 1800,
        }, headers=self.headers)
        curr = self.client.get('/api/recovery-roadmap/current', headers=self.headers).json()['data']
        day1 = curr['days'][0]
        task_id = day1['tasks'][0]['id']

        # Toggle task to completed
        res = self.client.post('/api/recovery-roadmap/toggle-task', json={
            'day_number': 1,
            'task_id': task_id
        }, headers=self.headers)
        self.assertEqual(res.status_code, 200)
        plan = res.json()['data']
        t = next(task for task in plan['days'][0]['tasks'] if task['id'] == task_id)
        self.assertTrue(t['completed'])

        # Verify state persists in fresh fetch
        fresh = self.client.get('/api/recovery-roadmap/current', headers=self.headers).json()['data']
        updated_task = next(t for t in fresh['days'][0]['tasks'] if t['id'] == task_id)
        self.assertTrue(updated_task['completed'])

    # 7. Reassessment Delta Comparison
    def test_reassessment_delta_comparison(self):
        """Second attempt must calculate exact score improvement and skill deltas."""
        # Baseline attempt: 60
        self.client.post('/api/assessments/submit', json={
            'roundId': 'round-1',
            'score': 60.0,
            'topicScores': {'Quantitative Aptitude': 55.0, 'Logical Reasoning': 65.0},
            'timeSeconds': 1800
        }, headers=self.headers)

        # Reassessment attempt: 84
        self.client.post('/api/assessments/submit', json={
            'roundId': 'round-1',
            'score': 84.0,
            'topicScores': {'Quantitative Aptitude': 82.0, 'Logical Reasoning': 86.0},
            'timeSeconds': 1600
        }, headers=self.headers)

        res = self.client.get('/api/reassessments', headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()['data']
        self.assertEqual(data['initialReadiness'], 60)
        self.assertEqual(data['currentReadiness'], 84)
        self.assertEqual(data['readinessImprovement'], 24.0)
        self.assertEqual(data['totalDrillsCompleted'], 2)

    # 8. Dashboard Data & Telemetry Consistency
    def test_dashboard_data_and_telemetry_consistency(self):
        """Dashboard telemetry, assessment summary, and attempt history must stay synchronized."""
        self.client.post('/api/assessments/submit', json={
            'roundId': 'round-1',
            'score': 85.0,
            'topicScores': {'Quantitative': 85.0},
            'timeSeconds': 1200
        }, headers=self.headers)

        # Check telemetry
        telemetry = self.client.get('/api/analytics/telemetry', headers=self.headers).json()['data']
        self.assertTrue(telemetry['hasAttempts'])
        self.assertEqual(telemetry['kpis']['totalAttempts'], 1)
        self.assertEqual(telemetry['kpis']['highestScore'], 85)

        # Check summary
        summary = self.client.get('/api/assessments/summary', headers=self.headers).json()['data']
        self.assertEqual(summary['overallReadiness'], 85)


if __name__ == '__main__':
    unittest.main()
