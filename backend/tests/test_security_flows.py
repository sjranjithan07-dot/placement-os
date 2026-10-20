"""Regression tests for the security-sensitive MVP flows.

Run with: python -m unittest backend.tests.test_security_flows
"""
import os
import tempfile
import unittest
from hashlib import sha256
from unittest.mock import patch
from uuid import uuid4

from fastapi import HTTPException
from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.database import connection, init_db
from backend.app.main import app
from backend.app.services.ai_quota import reserve_ai_request
from backend.app.services.coding_sandbox import run
from backend.app.services.rate_limit import _local_windows, enforce_request_limit


class SecurityFlowTests(unittest.TestCase):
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
        os.unlink(cls.database.name)

    def setUp(self):
        _local_windows.clear()

    def test_cors_rejects_unknown_origins_and_allows_configured_origin(self):
        allowed = self.client.options('/api/auth/login', headers={
            'Origin': 'http://localhost:5173',
            'Access-Control-Request-Method': 'POST',
        })
        rejected = self.client.options('/api/auth/login', headers={
            'Origin': 'https://not-placementos.example',
            'Access-Control-Request-Method': 'POST',
        })
        self.assertEqual(allowed.headers.get('access-control-allow-origin'), 'http://localhost:5173')
        self.assertIsNone(rejected.headers.get('access-control-allow-origin'))

    def test_reset_token_changes_password_once(self):
        email = f'candidate-{uuid4()}@example.com'
        password = 'original-password'
        registered = self.client.post('/api/auth/register', json={'name': 'Candidate', 'email': email, 'password': password})
        self.assertEqual(registered.status_code, 201)
        user_id = registered.json()['data']['user']['id']
        raw_token = 'a' * 48
        with connection() as db:
            db.execute(
                'INSERT INTO password_reset_tokens VALUES (?,?,?,?,?,?)',
                (str(uuid4()), user_id, sha256(raw_token.encode()).hexdigest(), '2999-01-01T00:00:00+00:00', None, '2026-01-01T00:00:00+00:00'),
            )

        reset = self.client.post('/api/auth/reset-password', json={'token': raw_token, 'password': 'new-password-123'})
        again = self.client.post('/api/auth/reset-password', json={'token': raw_token, 'password': 'another-password-123'})
        old_login = self.client.post('/api/auth/login', json={'email': email, 'password': password})
        new_login = self.client.post('/api/auth/login', json={'email': email, 'password': 'new-password-123'})
        self.assertEqual(reset.status_code, 200)
        self.assertEqual(again.status_code, 400)
        self.assertEqual(old_login.status_code, 401)
        self.assertEqual(new_login.status_code, 200)

    def test_forgot_password_does_not_reveal_account_existence(self):
        response = self.client.post('/api/auth/forgot-password', json={'email': 'unknown@example.com'})
        self.assertEqual(response.status_code, 202)
        self.assertEqual(response.json()['data']['message'], 'If an account exists for that email, a password reset link has been sent.')

    def test_code_runner_never_falls_back_to_the_host(self):
        with patch('backend.app.services.coding_sandbox.shutil.which', return_value=None):
            result = run('python', 'print("should not execute")', [{'input': '', 'expected': ''}])
        self.assertEqual(result['status'], 'SANDBOX_UNAVAILABLE')

    def test_daily_ai_quota_reserves_only_the_configured_number_of_requests(self):
        original_limit = settings.ai_daily_request_limit
        object.__setattr__(settings, 'ai_daily_request_limit', 1)
        user_id = f'user-{uuid4()}'
        try:
            reserve_ai_request(user_id)
            with self.assertRaises(HTTPException) as response:
                reserve_ai_request(user_id)
            self.assertEqual(response.exception.status_code, 429)
        finally:
            object.__setattr__(settings, 'ai_daily_request_limit', original_limit)

    def test_request_limiter_blocks_after_the_configured_local_limit(self):
        old_limit, old_redis = settings.api_rate_limit_per_minute, settings.redis_url
        client_key = f'test-{uuid4()}'
        try:
            object.__setattr__(settings, 'api_rate_limit_per_minute', 1)
            object.__setattr__(settings, 'redis_url', None)
            enforce_request_limit(client_key)
            with self.assertRaises(HTTPException) as response:
                enforce_request_limit(client_key)
            self.assertEqual(response.exception.status_code, 429)
        finally:
            object.__setattr__(settings, 'api_rate_limit_per_minute', old_limit)
            object.__setattr__(settings, 'redis_url', old_redis)

    def test_admin_console_requires_allowlisted_email_and_can_suspend_candidate(self):
        admin_email = f'admin-{uuid4()}@example.com'
        candidate_email = f'candidate-{uuid4()}@example.com'
        old_admins = settings.admin_emails
        try:
            admin = self.client.post('/api/auth/register', json={'name': 'Admin', 'email': admin_email, 'password': 'admin-password-123'}).json()['data']
            candidate = self.client.post('/api/auth/register', json={'name': 'Candidate', 'email': candidate_email, 'password': 'candidate-password-123'}).json()['data']
            object.__setattr__(settings, 'admin_emails', (admin_email,))
            denied = self.client.get('/api/admin/overview', headers={'Authorization': f'Bearer {candidate["token"]}'})
            allowed = self.client.get('/api/admin/overview', headers={'Authorization': f'Bearer {admin["token"]}'})
            question = self.client.post('/api/admin/questions', json={
                'company_id': 'google', 'role_id': 'swe', 'round_id': 'technical', 'topic': 'Data structures',
                'difficulty': 'medium', 'prompt': 'Which structure supports FIFO traversal?',
                'options': ['Stack', 'Queue', 'Set'], 'answer_index': 1,
            }, headers={'Authorization': f'Bearer {admin["token"]}'})
            updated = self.client.patch(f'/api/admin/users/{candidate["user"]["id"]}', json={'suspended': True, 'ai_daily_limit': 0}, headers={'Authorization': f'Bearer {admin["token"]}'})
            blocked = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {candidate["token"]}'})
            self.assertEqual(denied.status_code, 403)
            self.assertEqual(allowed.status_code, 200)
            self.assertEqual(question.status_code, 201)
            self.assertEqual(updated.status_code, 200)
            self.assertEqual(blocked.status_code, 403)
        finally:
            object.__setattr__(settings, 'admin_emails', old_admins)

    def test_opt_in_vision_endpoint_checks_a_transient_frame_without_storing_it(self):
        import cv2
        import numpy as np
        email = f'vision-{uuid4()}@example.com'
        account = self.client.post('/api/auth/register', json={'name': 'Vision Candidate', 'email': email, 'password': 'vision-password-123'}).json()['data']
        _, encoded = cv2.imencode('.png', np.zeros((80, 80, 3), dtype=np.uint8))
        response = self.client.post('/api/vision/face-check', headers={'Authorization': f'Bearer {account["token"]}'}, files={'frame': ('frame.png', encoded.tobytes(), 'image/png')})
        self.assertEqual(response.status_code, 200)
        self.assertIn('face_detected', response.json()['data'])

    def test_interview_audio_is_transcribed_without_persisting_the_recording(self):
        email = f'transcript-{uuid4()}@example.com'
        account = self.client.post('/api/auth/register', json={'name': 'Transcript Candidate', 'email': email, 'password': 'transcript-password-123'}).json()['data']
        with patch('backend.app.routers.ai_interview.transcribe', return_value='I built the API and added tests.') as provider:
            response = self.client.post(
                '/api/ai-interview/transcribe',
                headers={'Authorization': f'Bearer {account["token"]}'},
                files={'audio': ('answer.webm', b'not-real-audio-for-unit-test', 'audio/webm')},
                data={'language': 'en'},
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['data']['text'], 'I built the API and added tests.')
        self.assertIn('not saved', response.json()['data']['storage_notice'])
        provider.assert_called_once()


if __name__ == '__main__':
    unittest.main()
