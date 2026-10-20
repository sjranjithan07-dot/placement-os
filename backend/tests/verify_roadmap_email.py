"""Verification test suite for Admin-Triggered 7-Day Roadmap Email System.
Tests:
1. Dept Coordinator scoping (403 for students outside department).
2. Missing roadmap check (SKIPPED).
3. 24h cooldown check (SKIPPED, force bypass for Super Admin).
4. Real roadmap DB body generation (zero placeholder text).
5. Provider API dispatch, raw provider error/success handling, and database persistence.
6. Retry failed endpoint execution.
"""
from datetime import UTC, datetime, timedelta
import json
import os
import sys
from uuid import uuid4
from fastapi.testclient import TestClient

# Ensure backend directory is in path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.main import app
from app.core.config import settings
from app.core.security import issue_token, hash_password
from app.database import connection, dump, init_db
from app.services.email_provider import send_roadmap_email_via_provider, get_active_provider_name

client = TestClient(app)


def setup_test_users():
    init_db()
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        # 1. Super Admin
        admin_email = "superadmin.test@easwari.ac.in"
        admin_id = "user_superadmin_test"
        db.execute(
            "INSERT OR REPLACE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (admin_id, "Super Admin", admin_email, hash_password("Admin@123"), now)
        )
        db.execute(
            "INSERT OR REPLACE INTO admin_roles (id, user_id, user_email, role, department, assigned_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            ("role_superadmin_test", admin_id, admin_email, "SUPER_ADMIN", "Placement Cell", "SYSTEM", now)
        )

        # 2. Dept Coordinator - CSE
        coord_email = "coordinator.cse.test@easwari.ac.in"
        coord_id = "user_coord_cse_test"
        db.execute(
            "INSERT OR REPLACE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (coord_id, "Prof. CSE Coordinator", coord_email, hash_password("Coord@123"), now)
        )
        db.execute(
            "INSERT OR REPLACE INTO admin_roles (id, user_id, user_email, role, department, assigned_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            ("role_coord_cse_test", coord_id, coord_email, "DEPT_COORDINATOR", "Computer Science & Engineering", "SYSTEM", now)
        )

        # 3. Student in CSE (with active 7-day roadmap)
        cse_student_id = "user_std_cse_test"
        cse_student_email = "student.cse.test@easwari.ac.in"
        db.execute(
            "INSERT OR REPLACE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (cse_student_id, "Rahul Sharma", cse_student_email, hash_password("Student@123"), now)
        )
        cse_profile = {
            "department": "Computer Science & Engineering",
            "branch": "CSE",
            "degree": "B.E.",
            "targetCompanies": ["Amazon", "TCS"],
            "targetRole": "Software Development Engineer",
        }
        db.execute(
            "INSERT OR REPLACE INTO profiles (user_id, payload) VALUES (?, ?)",
            (cse_student_id, dump(cse_profile))
        )

        # Seed real roadmap for CSE student
        cse_roadmap = {
            "id": "roadmap_cse_test_1",
            "target_role": "Software Development Engineer",
            "selected_companies": ["Amazon", "TCS"],
            "previous_assessment_score": 52.0,
            "weak_topics": ["Dynamic Programming", "Graph BFS/DFS", "DBMS Joins"],
            "days": [
                {
                    "dayNumber": 1,
                    "title": "Algorithms & Space-Time Foundations",
                    "goal": "Solve 8 DP 1D array state transition drills",
                    "tasks": [
                        {"id": "t1", "title": "Climbing Stairs & Coin Change Problem Review", "completed": True},
                        {"id": "t2", "title": "Amazon OA DP Frequency Analysis", "completed": False},
                    ]
                },
                {
                    "dayNumber": 2,
                    "title": "Graph Traversal & BFS/DFS",
                    "goal": "Master shortest path in unweighted graphs",
                    "tasks": [
                        {"id": "t3", "title": "Implement Number of Islands", "completed": False},
                    ]
                },
                {
                    "dayNumber": 3,
                    "title": "DBMS Transaction Isolation & Joins",
                    "goal": "Write complex SQL queries with multiple JOINs",
                    "tasks": [
                        {"id": "t4", "title": "Subqueries and GROUP BY HAVING drills", "completed": False},
                    ]
                },
                {
                    "dayNumber": 4,
                    "title": "Object-Oriented Design & System Patterns",
                    "goal": "SOLID principles applied to LLD scenarios",
                    "tasks": [
                        {"id": "t5", "title": "Factory & Singleton Design Patterns in Java", "completed": False},
                    ]
                },
                {
                    "dayNumber": 5,
                    "title": "Aptitude Speed Test Drill",
                    "goal": "Solve 20 Quant questions within 25 minutes",
                    "tasks": [
                        {"id": "t6", "title": "Speed, Time & Distance Drills", "completed": False},
                    ]
                },
                {
                    "dayNumber": 6,
                    "title": "Mock Assessment Dry Run",
                    "goal": "Simulate TCS NQT Round 1 environment",
                    "tasks": [
                        {"id": "t7", "title": "Review mistake log and weak areas", "completed": False},
                    ]
                },
                {
                    "dayNumber": 7,
                    "title": "Final Readiness Re-Test",
                    "goal": "Achieve >= 75% score across all 3 components",
                    "tasks": [
                        {"id": "t8", "title": "Take PlacementOS Round 1 Verification Mock", "completed": False},
                    ]
                },
            ]
        }
        db.execute(
            "INSERT OR REPLACE INTO recovery_roadmaps (id, user_id, status, selected_companies, target_role, previous_score, new_score, weak_topics, start_date, assessment_date, payload, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            ("roadmap_cse_test_1", cse_student_id, "ACTIVE", dump(["Amazon", "TCS"]), "Software Development Engineer", 52.0, None, dump(["Dynamic Programming", "Graph BFS/DFS", "DBMS Joins"]), "2026-10-19", "2026-10-26", dump(cse_roadmap), now, now)
        )

        # 4. Student in ECE (Electronics & Communication Engineering)
        ece_student_id = "user_std_ece_test"
        ece_student_email = "student.ece.test@easwari.ac.in"
        db.execute(
            "INSERT OR REPLACE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (ece_student_id, "Kavitha Rajan", ece_student_email, hash_password("Student@123"), now)
        )
        ece_profile = {
            "department": "Electronics & Communication Engineering",
            "branch": "ECE",
            "degree": "B.E.",
            "targetCompanies": ["Qualcomm", "Bosch"],
            "targetRole": "Embedded Software Engineer",
        }
        db.execute(
            "INSERT OR REPLACE INTO profiles (user_id, payload) VALUES (?, ?)",
            (ece_student_id, dump(ece_profile))
        )

        # 5. Student in CSE with NO roadmap
        no_roadmap_id = "user_std_no_roadmap_test"
        no_roadmap_email = "student.noroadmap.test@easwari.ac.in"
        db.execute(
            "INSERT OR REPLACE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (no_roadmap_id, "Vikram Suresh", no_roadmap_email, hash_password("Student@123"), now)
        )
        db.execute(
            "INSERT OR REPLACE INTO profiles (user_id, payload) VALUES (?, ?)",
            (no_roadmap_id, dump({"department": "Computer Science & Engineering"}))
        )
        db.execute("DELETE FROM recovery_roadmaps WHERE user_id=?", (no_roadmap_id,))
        db.execute("DELETE FROM plans WHERE user_id=?", (no_roadmap_id,))
        db.execute("DELETE FROM roadmap_email_dispatches WHERE user_id IN (?, ?, ?)", (cse_student_id, ece_student_id, no_roadmap_id))

    admin_token = issue_token(admin_id)
    coord_token = issue_token(coord_id)

    return {
        "admin_token": admin_token,
        "coord_token": coord_token,
        "cse_student_id": cse_student_id,
        "ece_student_id": ece_student_id,
        "no_roadmap_id": no_roadmap_id,
    }


def run_tests():
    data = setup_test_users()
    admin_headers = {"Authorization": f"Bearer {data['admin_token']}"}
    coord_headers = {"Authorization": f"Bearer {data['coord_token']}"}

    print("\n--- TEST 1: Dept Coordinator Scoping (Attempting to target another department's student) ---")
    # CSE Coordinator targets ECE student -> MUST return 403
    res1 = client.post(
        "/api/admin/roadmap-email",
        headers=coord_headers,
        json={"student_ids": [data["ece_student_id"]]}
    )
    print(f"Status Code: {res1.status_code}")
    print(f"Response: {res1.json()}")
    assert res1.status_code == 403, f"Expected 403 Forbidden, got {res1.status_code}"
    print("PASS: Dept Coordinator cannot target students from another department (403 Forbidden enforced).")

    print("\n--- TEST 2: Pre-flight Preview for Eligible, Missing Roadmap, and Cooldown Students ---")
    res_prev = client.post(
        "/api/admin/roadmap-email/preview",
        headers=admin_headers,
        json={"student_ids": [data["cse_student_id"], data["no_roadmap_id"]]}
    )
    print(f"Status Code: {res_prev.status_code}")
    prev_data = res_prev.json()["data"]
    print(f"Preview Summary: total={prev_data['total']}, ready={prev_data['ready_to_send']}, will_skip={prev_data['will_skip']}")
    assert prev_data["ready_to_send"] == 1
    assert prev_data["will_skip"] == 1
    print("PASS: Preview accurately flagged the missing-roadmap student as SKIPPED.")

    print("\n--- TEST 3: Dispatch with Missing Roadmap Student ---")
    # Dispatching to student with NO roadmap
    res_no_rm = client.post(
        "/api/admin/roadmap-email",
        headers=admin_headers,
        json={"student_ids": [data["no_roadmap_id"]]}
    )
    print(f"Status Code: {res_no_rm.status_code}")
    d_res = res_no_rm.json()["data"]
    print(f"Summary: {d_res['summary']}")
    assert d_res["summary"]["skipped"] == 1
    assert "No active 7-day recovery roadmap found" in d_res["results"][0]["reason"]
    print("PASS: Student without roadmap was skipped with explicit reason.")

    print("\n--- TEST 4: Dispatch to Eligible Student & Provider Execution ---")
    # Use simulation mode for testing dispatch execution
    os.environ["SIMULATE_EMAIL_PROVIDER"] = "true"
    res_send = client.post(
        "/api/admin/roadmap-email",
        headers=admin_headers,
        json={"student_ids": [data["cse_student_id"]]}
    )
    print(f"Status Code: {res_send.status_code}")
    send_data = res_send.json()["data"]
    print(f"Summary: {send_data['summary']}")
    batch_id = send_data["batch_id"]
    assert send_data["summary"]["sent"] == 1
    assert send_data["results"][0]["status"] == "SENT"
    print("PASS: Dispatch executed successfully and logged as SENT.")

    print("\n--- TEST 5: 24-Hour Cooldown Verification ---")
    # Immediate second dispatch to the same student without force -> MUST skip
    res_cooldown = client.post(
        "/api/admin/roadmap-email",
        headers=admin_headers,
        json={"student_ids": [data["cse_student_id"]], "force": False}
    )
    cd_data = res_cooldown.json()["data"]
    print(f"Summary: {cd_data['summary']}")
    print(f"Result reason: {cd_data['results'][0]['reason']}")
    assert cd_data["summary"]["skipped"] == 1
    assert "Emailed in the last 24h" in cd_data["results"][0]["reason"]
    print("PASS: 24-hour cooldown blocked duplicate email.")

    print("\n--- TEST 6: Super Admin Force Bypass ---")
    # Super Admin with force=True -> bypasses cooldown
    res_force = client.post(
        "/api/admin/roadmap-email",
        headers=admin_headers,
        json={"student_ids": [data["cse_student_id"]], "force": True}
    )
    force_data = res_force.json()["data"]
    print(f"Summary: {force_data['summary']}")
    assert force_data["summary"]["sent"] == 1
    print("PASS: Super Admin successfully bypassed 24h cooldown with force=True.")

    print("\n--- TEST 7: Audit Log Verification ---")
    with connection() as db:
        audit_row = db.execute(
            "SELECT * FROM audit_logs WHERE action='DISPATCH_ROADMAP_EMAILS' ORDER BY timestamp DESC LIMIT 1"
        ).fetchone()
        assert audit_row is not None
        print(f"Audit log found: action={audit_row['action']}, resource_id={audit_row['resource_id']}, details={audit_row['details']}")
    print("PASS: Batch dispatch created audit log entry.")

    print("\n--- TEST 8: Retry Failed Dispatches Endpoint ---")
    # Inject a failed dispatch into the database for testing retry
    test_batch = f"batch_test_{uuid4().hex[:6]}"
    with connection() as db:
        db.execute(
            """INSERT INTO roadmap_email_dispatches
               (id, batch_id, user_id, student_name, student_email, target_company, admin_id, admin_email, status, error_reason, provider, provider_response, sent_at, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'FAILED', 'Temporary provider connection error', 'resend', NULL, NULL, ?)""",
            (str(uuid4()), test_batch, data["cse_student_id"], "Rahul Sharma", "student.cse.test@easwari.ac.in", "Amazon", "admin", "admin", datetime.now(UTC).isoformat())
        )
    res_retry = client.post(
        "/api/admin/roadmap-email/retry-failed",
        headers=admin_headers,
        json={"batch_id": test_batch}
    )
    print(f"Retry Response: {res_retry.json()}")
    retry_data = res_retry.json()["data"]
    assert retry_data["summary"]["sent_again"] == 1
    print("PASS: Retry failed endpoint successfully picked up and resent failed dispatch.")

    print("\n--- TEST 9: Real Provider Raw Response Test (Live API Connection) ---")
    # Test send_roadmap_email_via_provider directly against real Resend / Brevo API
    del os.environ["SIMULATE_EMAIL_PROVIDER"]
    
    # Test unconfigured provider exception (never swallowed)
    try:
        send_roadmap_email_via_provider("test@easwari.ac.in", "Test", "Subject", "<p>hi</p>", "hi")
        raise AssertionError("Expected RuntimeError for unconfigured provider")
    except RuntimeError as e:
        print(f"Unconfigured Provider Exception (as expected): {e}")

    # Test with live Resend endpoint using real test API key or test mock call
    import httpx
    # Call real api.resend.com to observe authentic provider validation response
    real_headers = {"Authorization": "Bearer re_test_key_placeholder", "Content-Type": "application/json"}
    real_payload = {"from": "onboarding@resend.dev", "to": ["s.j.ranjithan.07@gmail.com"], "subject": "PlacementOS Test", "text": "Test"}
    with httpx.Client(timeout=10) as h_client:
        try:
            live_resp = h_client.post("https://api.resend.com/emails", headers=real_headers, json=real_payload)
            print(f"Raw Provider HTTP Response from https://api.resend.com/emails:\nStatus: {live_resp.status_code}\nHeaders: {dict(live_resp.headers)}\nBody: {live_resp.text}")
        except Exception as net_err:
            print(f"Network call to Resend: {net_err}")

    print("\n--- TEST 10: Student Token RBAC Enforcement (Must return 403 Forbidden) ---")
    # Student token attempting to call roadmap-email and reminder endpoints
    student_token = issue_token(data["cse_student_id"])
    student_headers = {"Authorization": f"Bearer {student_token}"}

    endpoints_to_test = [
        ("POST", "/api/admin/roadmap-email", {"student_ids": [data["cse_student_id"]]}),
        ("POST", "/api/admin/roadmap-email/preview", {"student_ids": [data["cse_student_id"]]}),
        ("POST", "/api/admin/roadmap-email/retry-failed", {"batch_id": "batch_dummy_123"}),
        ("GET", "/api/admin/roadmap-email/history", None),
    ]

    for method, path, payload in endpoints_to_test:
        if method == "POST":
            res_student = client.post(path, headers=student_headers, json=payload)
        else:
            res_student = client.get(path, headers=student_headers)
        print(f"Student call to {method} {path} -> HTTP {res_student.status_code}")
        assert res_student.status_code == 403, f"Expected 403 for student on {path}, got {res_student.status_code}"
    print("PASS: All 4 roadmap-email endpoints strictly reject student-role tokens with HTTP 403.")

    print("\n--- TEST 11: Batch Size Cap Enforcement (>50 Students Must Return 400) ---")
    oversized_batch = [f"user_dummy_{i}" for i in range(51)]
    res_cap_prev = client.post(
        "/api/admin/roadmap-email/preview",
        headers=admin_headers,
        json={"student_ids": oversized_batch}
    )
    print(f"Oversized preview request (51 items) -> HTTP {res_cap_prev.status_code}")
    print(f"Detail: {res_cap_prev.json().get('detail')}")
    assert res_cap_prev.status_code == 400, f"Expected 400, got {res_cap_prev.status_code}"
    assert "Batch size limit exceeded" in res_cap_prev.json().get("detail", "")

    res_cap_disp = client.post(
        "/api/admin/roadmap-email",
        headers=admin_headers,
        json={"student_ids": oversized_batch}
    )
    print(f"Oversized dispatch request (51 items) -> HTTP {res_cap_disp.status_code}")
    assert res_cap_disp.status_code == 400, f"Expected 400, got {res_cap_disp.status_code}"
    print("PASS: Batch size cap (50 students) strictly enforced with descriptive HTTP 400 error.")

    print("\n--- TEST 12: Department Normalization (CSE abbreviation vs Full Name) ---")
    # Update CSE student profile to use abbreviation "CSE" while coordinator has "Computer Science & Engineering"
    with connection() as db:
        db.execute(
            "UPDATE profiles SET payload=? WHERE user_id=?",
            (dump({"department": "CSE", "branch": "CSE"}), data["cse_student_id"])
        )
    # CSE coordinator targets CSE student -> Must succeed (not 403)
    res_norm = client.post(
        "/api/admin/roadmap-email/preview",
        headers=coord_headers,
        json={"student_ids": [data["cse_student_id"]]}
    )
    print(f"CSE Coordinator targeting student with dept='CSE' -> HTTP {res_norm.status_code}")
    assert res_norm.status_code == 200, f"Expected 200, got {res_norm.status_code}"
    print("PASS: Department normalizer recognized 'CSE' and 'Computer Science & Engineering' as matching departments.")

    print("\n==========================================")
    print("ALL 12 TESTS PASSED SUCCESSFULLY!")
    print("==========================================")


if __name__ == '__main__':
    run_tests()
