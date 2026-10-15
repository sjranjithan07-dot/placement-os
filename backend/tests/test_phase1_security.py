"""
Phase 1 Security & Automated Testing Verification Suite.
Validates P0 Admin Authentication, P0 Audit Logging, P0 Fail-Closed Code Execution Sandbox.

Run with: python -m unittest backend.tests.test_phase1_security
"""
import json
import os
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.database import connection, init_db
from backend.app.main import app
from backend.app.services.coding_sandbox import run as run_sandbox, is_docker_available


class Phase1SecurityTests(unittest.TestCase):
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
        self.admin_email = f"approved-admin-{uuid4().hex[:8]}@easwari.ac.in"
        self.student_email = f"student-{uuid4().hex[:8]}@easwari.ac.in"
        self.attacker_email = f"attacker-{uuid4().hex[:8]}@external.com"

        # Register users
        admin_res = self.client.post('/api/auth/register', json={
            'name': 'System Administrator',
            'email': self.admin_email,
            'password': 'AdminSecurePassword!2026'
        }).json()['data']
        self.admin_token = admin_res['token']
        self.admin_id = admin_res['user']['id']

        student_res = self.client.post('/api/auth/register', json={
            'name': 'Regular Student',
            'email': self.student_email,
            'password': 'StudentPassword!2026'
        }).json()['data']
        self.student_token = student_res['token']
        self.student_id = student_res['user']['id']

        attacker_res = self.client.post('/api/auth/register', json={
            'name': 'Malicious User',
            'email': self.attacker_email,
            'password': 'AttackerPassword!2026'
        }).json()['data']
        self.attacker_token = attacker_res['token']
        self.attacker_id = attacker_res['user']['id']

        # Set approved admin emails in settings
        self.old_admins = settings.admin_emails
        object.__setattr__(settings, 'admin_emails', (self.admin_email,))

    def tearDown(self):
        object.__setattr__(settings, 'admin_emails', self.old_admins)

    # -------------------------------------------------------------------------
    # 1. P0: PROPER ADMIN AUTHENTICATION & STRICT RBAC
    # -------------------------------------------------------------------------
    def test_unauthenticated_requests_to_admin_endpoints_return_401(self):
        """Unauthenticated requests without Bearer tokens must return HTTP 401."""
        endpoints = [
            ('/api/admin/overview', 'GET'),
            ('/api/admin/dashboard-analytics', 'GET'),
            ('/api/admin/students', 'GET'),
            ('/api/admin/audit-logs', 'GET'),
            ('/api/admin/system-settings', 'GET'),
            ('/api/admin/roles', 'GET'),
        ]
        for path, method in endpoints:
            if method == 'GET':
                res = self.client.get(path)
            self.assertEqual(res.status_code, 401, f"Expected 401 for unauthenticated {path}, got {res.status_code}")

    def test_legacy_bypass_tokens_are_strictly_rejected(self):
        """Bypass tokens like admin-key-verified-token must be rejected with 401."""
        for bypass_token in ('admin-key-verified-token', 'offline-token-active', 'forged-token'):
            res = self.client.get('/api/admin/overview', headers={'Authorization': f'Bearer {bypass_token}'})
            self.assertEqual(res.status_code, 401, f"Bypass token {bypass_token} was not rejected!")

    def test_students_and_external_users_are_strictly_blocked_with_403(self):
        """Authenticated non-admin students must receive HTTP 403 Forbidden across all admin functions."""
        protected_routes = [
            ('/api/admin/overview', 'GET', None),
            ('/api/admin/dashboard-analytics', 'GET', None),
            ('/api/admin/students', 'GET', None),
            ('/api/admin/audit-logs', 'GET', None),
            ('/api/admin/system-settings', 'GET', None),
            ('/api/admin/roles', 'GET', None),
            ('/api/admin/announcements', 'GET', None),
            (f'/api/admin/users/{self.student_id}', 'PATCH', {'suspended': True}),
            ('/api/admin/companies', 'POST', {'id': 'hacked_co', 'name': 'Hacked Co', 'tier': 'TIER_1', 'official_career_url': 'https://hacked.com'}),
            ('/api/admin/system-settings', 'PATCH', {'academic_year': '2030'}),
        ]
        for path, method, payload in protected_routes:
            headers = {'Authorization': f'Bearer {self.student_token}'}
            if method == 'GET':
                res = self.client.get(path, headers=headers)
            elif method == 'POST':
                res = self.client.post(path, json=payload, headers=headers)
            elif method == 'PATCH':
                res = self.client.patch(path, json=payload, headers=headers)
            self.assertEqual(res.status_code, 403, f"Security failure: Student was able to access {method} {path}! Status: {res.status_code}")

    def test_approved_admin_in_admin_emails_is_granted_access(self):
        """User whose verified email matches ADMIN_EMAILS has full administrative authorization."""
        res = self.client.get('/api/admin/overview', headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(res.status_code, 200)

        dash = self.client.get('/api/admin/dashboard-analytics', headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(dash.status_code, 200)
        self.assertIn('kpis', dash.json()['data'])

    def test_role_assignment_grants_access_to_non_superadmin(self):
        """Staff assigned a placement officer role in admin_roles can access admin endpoints."""
        staff_email = f"staff-{uuid4().hex[:8]}@easwari.ac.in"
        staff = self.client.post('/api/auth/register', json={
            'name': 'Staff Officer',
            'email': staff_email,
            'password': 'StaffPassword!2026'
        }).json()['data']

        # Initially staff is denied
        denied = self.client.get('/api/admin/overview', headers={'Authorization': f'Bearer {staff["token"]}'})
        self.assertEqual(denied.status_code, 403)

        # Admin assigns staff role
        assign_res = self.client.post('/api/admin/roles', json={
            'user_email': staff_email,
            'role': 'PLACEMENT_OFFICER',
            'department': 'Computer Science'
        }, headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(assign_res.status_code, 201)

        # Now staff is authorized
        allowed = self.client.get('/api/admin/overview', headers={'Authorization': f'Bearer {staff["token"]}'})
        self.assertEqual(allowed.status_code, 200)

    # -------------------------------------------------------------------------
    # 2. P0: ADMIN AUDIT LOGS (WHO, WHAT, WHEN)
    # -------------------------------------------------------------------------
    def test_student_suspension_and_reactivation_records_audit_trail(self):
        """Suspending and reactivating students must create clear, immutable audit logs."""
        # 1. Suspend Student
        suspend_res = self.client.patch(
            f'/api/admin/users/{self.student_id}',
            json={'suspended': True},
            headers={'Authorization': f'Bearer {self.admin_token}'}
        )
        self.assertEqual(suspend_res.status_code, 200)

        # Verify student is immediately locked out
        locked_out = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {self.student_token}'})
        self.assertEqual(locked_out.status_code, 403)

        # 2. Reactivate Student
        reactivate_res = self.client.patch(
            f'/api/admin/users/{self.student_id}',
            json={'suspended': False},
            headers={'Authorization': f'Bearer {self.admin_token}'}
        )
        self.assertEqual(reactivate_res.status_code, 200)

        # Verify student can access again
        unlocked = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {self.student_token}'})
        self.assertEqual(unlocked.status_code, 200)

        # 3. Verify Audit Logs
        logs_res = self.client.get('/api/admin/audit-logs', headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(logs_res.status_code, 200)
        logs = logs_res.json()['data']

        suspend_entry = next((l for l in logs if l['action'] == 'SUSPEND_STUDENT' and l['resource_id'] == self.student_id), None)
        reactivate_entry = next((l for l in logs if l['action'] == 'REACTIVATE_STUDENT' and l['resource_id'] == self.student_id), None)

        self.assertIsNotNone(suspend_entry, "Audit log missing for SUSPEND_STUDENT")
        self.assertEqual(suspend_entry['admin_email'], self.admin_email)
        self.assertIsNotNone(reactivate_entry, "Audit log missing for REACTIVATE_STUDENT")
        self.assertEqual(reactivate_entry['admin_email'], self.admin_email)

    def test_question_curation_records_audit_trail(self):
        """Creating, toggling, and deleting questions must generate audit logs."""
        # Create Question
        q_res = self.client.post('/api/admin/questions', json={
            'company_id': 'tcs',
            'role_id': 'fresher-sde',
            'round_id': 'round-1',
            'topic': 'Logical Reasoning',
            'difficulty': 'medium',
            'prompt': 'If all bloops are razzies and all razzies are lazzies, are all bloops lazzies?',
            'options': ['Yes', 'No', 'Cannot determine'],
            'answer_index': 0
        }, headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(q_res.status_code, 201)
        qid = q_res.json()['data']['id']

        # Toggle Question
        toggle_res = self.client.patch(f'/api/admin/questions/{qid}?active=false', headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(toggle_res.status_code, 200)

        # Delete Question
        del_res = self.client.delete(f'/api/admin/questions/{qid}', headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(del_res.status_code, 204)

        # Inspect audit logs
        logs = self.client.get('/api/admin/audit-logs', headers={'Authorization': f'Bearer {self.admin_token}'}).json()['data']
        actions = [l['action'] for l in logs if l.get('resource_id') == qid]
        self.assertIn('CREATE_QUESTION', actions)
        self.assertIn('DEACTIVATE_QUESTION', actions)
        self.assertIn('DELETE_QUESTION', actions)

    def test_system_settings_update_records_audit_trail(self):
        """Changing system platform configuration records audit trail."""
        res = self.client.patch('/api/admin/system-settings', json={
            'academic_year': '2026 - 2027',
            'default_ai_daily_limit': 50
        }, headers={'Authorization': f'Bearer {self.admin_token}'})
        self.assertEqual(res.status_code, 200)

        logs = self.client.get('/api/admin/audit-logs', headers={'Authorization': f'Bearer {self.admin_token}'}).json()['data']
        settings_log = next((l for l in logs if l['action'] == 'UPDATE_SYSTEM_SETTINGS'), None)
        self.assertIsNotNone(settings_log)
        self.assertEqual(settings_log['admin_email'], self.admin_email)

    # -------------------------------------------------------------------------
    # 3. P0: DOCKER-ONLY CODE EXECUTION (FAIL CLOSED)
    # -------------------------------------------------------------------------
    def test_sandbox_fails_closed_when_docker_is_unavailable(self):
        """When Docker daemon is inactive and host fallback is disabled, sandbox returns SANDBOX_UNAVAILABLE."""
        with patch('backend.app.services.coding_sandbox.shutil.which', return_value=None):
            result = run_sandbox('python', 'print("unsafe")', [{'input': '', 'expected': ''}])
            self.assertEqual(result['status'], 'SANDBOX_UNAVAILABLE')
            self.assertIn('host process fallback is disabled', result['message'])

    def test_docker_runner_enforces_security_flags(self):
        """When executing in Docker, verifies command flags: --network none, --memory, --cpus, --pids-limit, --read-only, --rm."""
        with patch('backend.app.services.coding_sandbox.is_docker_available', return_value=True):
            with patch('backend.app.services.coding_sandbox.subprocess.run') as mock_subproc:
                mock_subproc.return_value.returncode = 0
                mock_subproc.return_value.stdout = 'hello\n'
                mock_subproc.return_value.stderr = ''

                run_sandbox('python', 'print("hello")', [{'input': '', 'expected': 'hello'}])

                self.assertTrue(mock_subproc.called)
                cmd_args = mock_subproc.call_args[0][0]

                # Security flags assertion
                self.assertIn('--network', cmd_args)
                idx_net = cmd_args.index('--network')
                self.assertEqual(cmd_args[idx_net + 1], 'none')

                self.assertIn('--rm', cmd_args)
                self.assertIn('--read-only', cmd_args)
                self.assertIn('--memory', cmd_args)
                self.assertIn('--cpus', cmd_args)
                self.assertIn('--pids-limit', cmd_args)
                self.assertIn('--security-opt', cmd_args)
                self.assertIn('--cap-drop=ALL', cmd_args)


if __name__ == '__main__':
    unittest.main()
