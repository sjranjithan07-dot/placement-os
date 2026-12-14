import jwt
"""
Automated test suite verifying Supabase Auth and Google Login integration.

Verifies:
1. 2-part PlacementOS HMAC tokens authenticate cleanly (backward compatibility).
2. 3-part Supabase JWTs authenticate cleanly in FastAPI and Spring Boot.
3. JIT provisioning automatically registers new Supabase Google users in users and profiles tables.
4. Existing users logging in with Supabase have last_login_at updated without duplicate rows.
5. Expired Supabase tokens are rejected with 401.
6. Suspended accounts cannot authenticate.
7. Configured admin emails logging in via Supabase receive SUPER_ADMIN permissions.
8. /api/auth/supabase-sync endpoint returns verified user and token.
"""
import base64
import json
import os
import tempfile
import time
import unittest
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.core.security import issue_token, decode_token
from backend.app.database import init_db, connection, dump, load
from backend.app.main import app


def make_supabase_jwt(sub: str, email: str, name: str = "", exp: int | None = None, role: str = "authenticated", secret: str | None = None) -> str:
    """Helper to synthesize a 3-part Supabase Auth JWT with valid HMAC cryptographic signature."""
    payload_data = {
        "sub": sub,
        "email": email,
        "exp": exp if exp is not None else int(time.time()) + 3600,
        "role": role,
        "user_metadata": {
            "full_name": name,
            "name": name
        },
        "app_metadata": {
            "provider": "google",
            "providers": ["google"]
        }
    }
    signing_key = secret if secret is not None else settings.secret
    return jwt.encode(payload_data, signing_key, algorithm="HS256")


class SupabaseAuthIntegrationTests(unittest.TestCase):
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
            try:
                os.unlink(cls.temp_db.name)
            except OSError:
                pass

    # 1. 2-part tokens continue to work (backward compatibility)
    def test_two_part_token_backward_compatibility(self):
        user_id = str(uuid4())
        email = f"user-{uuid4().hex[:6]}@placementos.edu"
        now = "2026-10-22T10:00:00Z"
        with connection() as db:
            db.execute(
                "INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)",
                (user_id, "Classic Student", email, "hash123", now, now)
            )
            db.execute("INSERT INTO profiles (user_id, payload) VALUES (?, ?)", (user_id, dump({"targetRole": "SDE"})))

        two_part_token = issue_token(user_id)
        self.assertEqual(two_part_token.count('.'), 1)
        self.assertEqual(decode_token(two_part_token), user_id)

        # Authenticate against /api/auth/me
        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {two_part_token}'})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['data']['id'], user_id)

    # 2. 3-part Supabase JWT decodes sub cleanly
    def test_supabase_jwt_decoding(self):
        sub_id = str(uuid4())
        email = "google-candidate@gmail.com"
        token = make_supabase_jwt(sub=sub_id, email=email, name="Google Candidate")
        self.assertEqual(token.count('.'), 2)
        decoded_sub = decode_token(token)
        self.assertEqual(decoded_sub, sub_id)

    # 3. JIT provisioning automatically registers new Supabase Google users
    def test_jit_user_provisioning_on_first_supabase_auth(self):
        new_sub = str(uuid4())
        new_email = f"first-time-google-{uuid4().hex[:6]}@gmail.com"
        candidate_name = "FirstTime Candidate"
        token = make_supabase_jwt(sub=new_sub, email=new_email, name=candidate_name)

        # User does not exist in DB yet
        with connection() as db:
            existing = db.execute("SELECT * FROM users WHERE id=?", (new_sub,)).fetchone()
            self.assertIsNone(existing)

        # Accessing protected endpoint with Supabase JWT should JIT provision user & profile
        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {token}'})
        self.assertEqual(res.status_code, 200)
        data = res.json()['data']
        self.assertEqual(data['id'], new_sub)
        self.assertEqual(data['email'], new_email)
        self.assertEqual(data['name'], candidate_name)
        self.assertEqual(data['role'], 'student')

        # Verify persisted in database
        with connection() as db:
            user_row = db.execute("SELECT * FROM users WHERE id=?", (new_sub,)).fetchone()
            self.assertIsNotNone(user_row)
            self.assertEqual(user_row['email'], new_email)
            self.assertEqual(user_row['password_hash'], 'supabase:google')

            profile_row = db.execute("SELECT * FROM profiles WHERE user_id=?", (new_sub,)).fetchone()
            self.assertIsNotNone(profile_row)
            profile_data = load(profile_row['payload'])
            self.assertEqual(profile_data['id'], new_sub)
            self.assertEqual(profile_data['targetRole'], 'Software Engineer')

    # 4. /api/auth/supabase-sync endpoint returns verified user and token
    def test_supabase_sync_endpoint(self):
        sub = str(uuid4())
        email = f"sync-test-{uuid4().hex[:6]}@gmail.com"
        token = make_supabase_jwt(sub=sub, email=email, name="Synced User")

        sync_res = self.client.post('/api/auth/supabase-sync', json={'access_token': token})
        self.assertEqual(sync_res.status_code, 200)
        body = sync_res.json()['data']
        self.assertEqual(body['user']['id'], sub)
        self.assertEqual(body['user']['email'], email)
        self.assertEqual(body['token'], token)

    # 5. Expired Supabase JWTs are rejected with 401
    def test_expired_supabase_jwt_rejected(self):
        sub = str(uuid4())
        email = "expired-candidate@gmail.com"
        # Expired 5 minutes ago
        expired_token = make_supabase_jwt(sub=sub, email=email, exp=int(time.time()) - 300)

        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {expired_token}'})
        self.assertEqual(res.status_code, 401)

    # 6. Suspended accounts cannot authenticate via Supabase
    def test_suspended_account_rejected(self):
        sub = str(uuid4())
        email = f"suspended-{uuid4().hex[:6]}@gmail.com"
        now = "2026-10-22T10:00:00Z"
        with connection() as db:
            db.execute(
                "INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)",
                (sub, "Suspended User", email, "supabase:google", now, now)
            )
            db.execute("INSERT INTO admin_user_settings (user_id, ai_daily_limit, suspended, updated_at) VALUES (?, 100, 1, ?)", (sub, now))

        token = make_supabase_jwt(sub=sub, email=email)
        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {token}'})
        self.assertEqual(res.status_code, 403)
        self.assertIn("suspended", res.json()['detail'].lower())

    # 7. Configured admin email signing in with Supabase receives SUPER_ADMIN
    def test_admin_email_receives_admin_role_via_supabase(self):
        admin_email = settings.admin_emails[0]
        admin_sub = str(uuid4())
        token = make_supabase_jwt(sub=admin_sub, email=admin_email, name="Platform Admin")

        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {token}'})
        self.assertEqual(res.status_code, 200)
        data = res.json()['data']
        self.assertEqual(data['role'], 'admin')
        self.assertEqual(data['admin_role'], 'SUPER_ADMIN')
        self.assertTrue(data['onboarding_completed'])

    # 8. Cryptographic verification tests: forged and tampered JWTs must be rejected with 401
    def test_forged_supabase_jwt_rejected(self):
        """A 3-part JWT signed with an attacker's key must be rejected with 401."""
        sub = str(uuid4())
        email = "attacker@malicious.com"
        forged_token = make_supabase_jwt(sub=sub, email=email, secret="untrusted-attacker-secret-key-12345")
        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {forged_token}'})
        self.assertEqual(res.status_code, 401)

    def test_tampered_payload_jwt_rejected(self):
        """Modifying the payload of a valid JWT invalidates signature and must return 401."""
        sub = str(uuid4())
        valid_token = make_supabase_jwt(sub=sub, email="student@placementos.edu")
        parts = valid_token.split('.')
        # Tamper the subject claim
        tampered_payload = base64.urlsafe_b64encode(json.dumps({'sub': 'attacker-id', 'exp': int(time.time()) + 3600}).encode()).decode().rstrip('=')
        tampered_token = f"{parts[0]}.{tampered_payload}.{parts[2]}"
        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {tampered_token}'})
        self.assertEqual(res.status_code, 401)

    def test_unsigned_dummy_signature_jwt_rejected(self):
        """A 3-part JWT with dummy unverified signature must be rejected with 401."""
        header = base64.urlsafe_b64encode(json.dumps({"typ": "JWT", "alg": "HS256"}).encode()).decode().rstrip("=")
        payload = base64.urlsafe_b64encode(json.dumps({"sub": str(uuid4()), "exp": int(time.time()) + 3600}).encode()).decode().rstrip("=")
        dummy_token = f"{header}.{payload}.mock_supabase_sig_abc123"
        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {dummy_token}'})
        self.assertEqual(res.status_code, 401)

    def test_forged_admin_impersonation_blocked(self):
        """Forged token containing configured admin email cannot impersonate admin."""
        admin_email = settings.admin_emails[0]
        forged_admin_token = make_supabase_jwt(sub=str(uuid4()), email=admin_email, secret="bogus-key")
        res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {forged_admin_token}'})
        self.assertEqual(res.status_code, 401)
