import os
import sys
import unittest
from uuid import uuid4
from fastapi.testclient import TestClient

# Ensure backend root on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.main import app
from app.database import connection, init_db
from app.core.config import settings
from manage_admin import promote_user, demote_user

client = TestClient(app)

class TestRBACSecurity(unittest.TestCase):

    def setUp(self):
        init_db()

    def test_registration_strictly_assigns_student_role(self):
        """Newly registered accounts must always receive the STUDENT role, even if injection is attempted."""
        test_email = f"student_{uuid4().hex[:8]}@easwari.ac.in"
        reg_payload = {
            "name": "Test Student Candidate",
            "email": test_email,
            "password": "Password123!",
            "role": "admin",  # Malicious privilege escalation attempt in body
            "admin_role": "SUPER_ADMIN"
        }

        res = client.post("/api/auth/register", json=reg_payload)
        self.assertEqual(res.status_code, 201, res.text)
        data = res.json()["data"]
        user = data["user"]
        token = data["token"]

        # Must be STUDENT, never ADMIN
        self.assertEqual(user["role"], "student")
        self.assertIsNone(user.get("admin_role"))
        self.assertFalse(user.get("onboarding_completed"))

        # Server session check via /api/auth/me
        me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(me_res.status_code, 200)
        me_user = me_res.json()["data"]
        self.assertEqual(me_user["role"], "student")
        self.assertIsNone(me_user.get("admin_role"))

    def test_unauthenticated_admin_endpoints_reject_with_401(self):
        """Unauthenticated requests to all administrative endpoints must receive HTTP 401."""
        admin_endpoints = [
            ("GET", "/api/admin/overview"),
            ("GET", "/api/admin/students"),
            ("GET", "/api/admin/roles"),
            ("GET", "/api/admin/audit-logs"),
            ("GET", "/api/admin/announcements"),
            ("GET", "/api/admin/questions/all"),
        ]

        for method, path in admin_endpoints:
            if method == "GET":
                res = client.get(path)
            self.assertEqual(res.status_code, 401, f"{path} did not return 401 for unauthenticated request")

    def test_student_role_rejected_with_403_on_admin_endpoints(self):
        """Authenticated students attempting to access administrative endpoints must receive HTTP 403."""
        student_email = f"student_gate_{uuid4().hex[:8]}@easwari.ac.in"
        reg_res = client.post("/api/auth/register", json={
            "name": "Normal Student",
            "email": student_email,
            "password": "Password123!"
        })
        self.assertEqual(reg_res.status_code, 201)
        student_token = reg_res.json()["data"]["token"]
        student_headers = {"Authorization": f"Bearer {student_token}"}

        admin_endpoints = [
            ("GET", "/api/admin/overview"),
            ("GET", "/api/admin/students"),
            ("GET", "/api/admin/roles"),
            ("GET", "/api/admin/audit-logs"),
            ("GET", "/api/admin/announcements"),
            ("GET", "/api/admin/questions/all"),
            ("POST", "/api/admin/roles", {"user_email": "target@easwari.ac.in", "role": "SUPER_ADMIN"}),
        ]

        for item in admin_endpoints:
            method = item[0]
            path = item[1]
            payload = item[2] if len(item) > 2 else None

            if method == "GET":
                res = client.get(path, headers=student_headers)
            elif method == "POST":
                res = client.post(path, json=payload, headers=student_headers)

            self.assertEqual(res.status_code, 403, f"{path} returned {res.status_code} instead of 403 for student")
            self.assertTrue("admin" in res.json().get("detail", "").lower() or "required" in res.json().get("detail", "").lower())

    def test_secure_admin_provisioning_and_demotion(self):
        """An authorized operator can promote a user to admin and revoke admin privileges via CLI/database."""
        faculty_email = f"faculty_{uuid4().hex[:8]}@easwari.ac.in"
        reg_res = client.post("/api/auth/register", json={
            "name": "Dr. Ramesh (Faculty)",
            "email": faculty_email,
            "password": "SecurePassword123!"
        })
        self.assertEqual(reg_res.status_code, 201)
        token = reg_res.json()["data"]["token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Step 1: Normal state -> Student (HTTP 403 on admin overview)
        res_before = client.get("/api/admin/overview", headers=headers)
        self.assertEqual(res_before.status_code, 403)

        # Step 2: Operator provisions admin role
        promote_user(faculty_email, "SUPER_ADMIN", department="Computer Science & Engineering")

        # Step 3: Server recognizes updated role immediately
        me_res = client.get("/api/auth/me", headers=headers)
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.json()["data"]["role"], "admin")
        self.assertEqual(me_res.json()["data"]["admin_role"], "SUPER_ADMIN")

        # Step 4: Admin endpoints succeed with HTTP 200
        res_after = client.get("/api/admin/overview", headers=headers)
        self.assertEqual(res_after.status_code, 200)
        self.assertIn("users", res_after.json()["data"])

        roles_res = client.get("/api/admin/roles", headers=headers)
        self.assertEqual(roles_res.status_code, 200)

        # Step 5: Operator demotes the user
        demote_user(faculty_email)

        # Step 6: User immediately loses access (HTTP 403)
        res_demoted = client.get("/api/admin/overview", headers=headers)
        self.assertEqual(res_demoted.status_code, 403)

    def test_student_private_data_isolation(self):
        """Students cannot access or tamper with other students' profiles or attempt history."""
        # Register Student A
        email_a = f"student_a_{uuid4().hex[:8]}@easwari.ac.in"
        res_a = client.post("/api/auth/register", json={"name": "Student A", "email": email_a, "password": "Password123!"})
        token_a = res_a.json()["data"]["token"]
        headers_a = {"Authorization": f"Bearer {token_a}"}

        # Register Student B
        email_b = f"student_b_{uuid4().hex[:8]}@easwari.ac.in"
        res_b = client.post("/api/auth/register", json={"name": "Student B", "email": email_b, "password": "Password123!"})
        token_b = res_b.json()["data"]["token"]
        headers_b = {"Authorization": f"Bearer {token_b}"}

        # Student A updates profile with secret goal
        client.put("/api/profile", json={"targetRole": "Confidential AI Researcher", "targetCompany": "DeepMind"}, headers=headers_a)

        # Student B queries own profile
        prof_b = client.get("/api/profile", headers=headers_b)
        self.assertEqual(prof_b.status_code, 200)
        # Must NOT contain Student A's private target role
        self.assertNotEqual(prof_b.json()["data"].get("targetRole"), "Confidential AI Researcher")
        self.assertEqual(prof_b.json()["data"]["email"], email_b)

if __name__ == '__main__':
    unittest.main()
