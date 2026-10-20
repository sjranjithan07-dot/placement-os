"""Script to test real Resend email delivery and failure paths without mocks."""
import os
import sys
import json
from uuid import uuid4
from datetime import UTC, datetime
from dotenv import load_dotenv

load_dotenv('backend/.env')
sys.path.insert(0, os.path.abspath('backend'))

from fastapi.testclient import TestClient
from app.main import app
from app.database import connection
from app.core.security import issue_token, hash_password
from app.core.config import settings

client = TestClient(app)

def setup_real_student():
    student_email = "s.j.ranjithan.07@gmail.com"
    student_id = "user_student_real_ranjithan"
    now = datetime.now(UTC).isoformat()
    
    with connection() as db:
        db.execute(
            "INSERT OR REPLACE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (student_id, "Ranjithan S J", student_email, hash_password("Student@123"), now)
        )
        profile = {
            "department": "Computer Science & Engineering",
            "branch": "CSE",
            "degree": "B.E.",
            "targetCompanies": ["Amazon", "TCS"],
            "targetRole": "Software Development Engineer",
        }
        db.execute(
            "INSERT OR REPLACE INTO profiles (user_id, payload) VALUES (?, ?)",
            (student_id, json.dumps(profile))
        )
        roadmap_payload = {
            "weak_topics": ["Dynamic Programming", "Graph BFS/DFS", "DBMS Joins & Transactions"],
            "days": [
                {
                    "day_number": 1,
                    "focus": "Dynamic Programming Patterns",
                    "tasks": [
                        {"title": "Solve 0/1 Knapsack & Subset Sum", "time_estimate_mins": 45, "completed": False},
                        {"title": "Review Longest Common Subsequence on LeetCode", "time_estimate_mins": 40, "completed": False}
                    ]
                },
                {
                    "day_number": 2,
                    "focus": "Graph Traversal & Topological Sort",
                    "tasks": [
                        {"title": "Course Schedule I & II (Cycle Detection)", "time_estimate_mins": 50, "completed": False},
                        {"title": "Rotting Oranges Multi-source BFS", "time_estimate_mins": 35, "completed": False}
                    ]
                },
                {
                    "day_number": 3,
                    "focus": "Database Systems & SQL Optimization",
                    "tasks": [
                        {"title": "Practice Indexing & Query Plans", "time_estimate_mins": 40, "completed": False},
                        {"title": "ACID properties deep dive for technical rounds", "time_estimate_mins": 30, "completed": False}
                    ]
                }
            ]
        }
        db.execute(
            """INSERT OR REPLACE INTO recovery_roadmaps 
               (id, user_id, status, selected_companies, target_role, previous_score, new_score, weak_topics, start_date, assessment_date, payload, created_at, updated_at) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                "roadmap_real_ranjithan",
                student_id,
                "ACTIVE",
                json.dumps(["Amazon", "TCS"]),
                "Software Development Engineer",
                58.0,
                None,
                json.dumps(["Dynamic Programming", "Graph BFS/DFS", "DBMS Joins & Transactions"]),
                "2026-10-20",
                "2026-10-27",
                json.dumps(roadmap_payload),
                now,
                now
            )
        )
        # Clean any past cooldowns for this student
        db.execute("DELETE FROM roadmap_email_dispatches WHERE user_id=?", (student_id,))
    
    admin_token = issue_token("admin_e2e_test")
    return student_id, student_email, admin_token

def run_real_delivery():
    key = os.getenv('RESEND_API_KEY') or settings.resend_api_key
    if not key or not key.strip().startswith('re_'):
        print(f"ERROR: RESEND_API_KEY not configured or invalid. Found: '{key}'")
        return False
    
    student_id, student_email, admin_token = setup_real_student()
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    
    print(f"\n==========================================")
    print(f"STEP 1: DISPATCHING REAL EMAIL VIA RESEND")
    print(f"Recipient: {student_email}")
    print(f"Provider: resend (API Key: {key[:7]}...{key[-4:]})")
    print(f"==========================================")
    
    res = client.post(
        "/api/admin/roadmap-email",
        headers=admin_headers,
        json={"student_ids": [student_id], "force": True}
    )
    print(f"Status Code: {res.status_code}")
    res_data = res.json().get('data', {})
    print(f"Response Body: {json.dumps(res_data, indent=2)}")
    
    # Verify in DB
    with connection() as db:
        row = db.execute(
            "SELECT * FROM roadmap_email_dispatches WHERE user_id=? ORDER BY created_at DESC LIMIT 1",
            (student_id,)
        ).fetchone()
        if row:
            print("\nDatabase Dispatch Record:")
            print(f"  Dispatch ID: {row['id']}")
            print(f"  Status: {row['status']}")
            print(f"  Provider: {row['provider']}")
            print(f"  Provider Response: {row['provider_response']}")
            print(f"  Sent At: {row['sent_at']}")
            print(f"  Error Reason: {row['error_reason']}")
    
    print(f"\n==========================================")
    print(f"STEP 2: TESTING FAILURE PATH WITH INVALID KEY")
    print(f"==========================================")
    os.environ['RESEND_API_KEY'] = 're_invalid_test_key_abc123'
    # Clear cooldown to test failure
    with connection() as db:
        db.execute("DELETE FROM roadmap_email_dispatches WHERE user_id=?", (student_id,))
    
    fail_res = client.post(
        "/api/admin/roadmap-email",
        headers=admin_headers,
        json={"student_ids": [student_id], "force": True}
    )
    print(f"Failure Dispatch Status Code: {fail_res.status_code}")
    fail_data = fail_res.json().get('data', {})
    print(f"Failure Response Body: {json.dumps(fail_data, indent=2)}")
    
    with connection() as db:
        fail_row = db.execute(
            "SELECT * FROM roadmap_email_dispatches WHERE user_id=? ORDER BY created_at DESC LIMIT 1",
            (student_id,)
        ).fetchone()
        if fail_row:
            print("\nDatabase Failed Record:")
            print(f"  Dispatch ID: {fail_row['id']}")
            print(f"  Status: {fail_row['status']}")
            print(f"  Error Reason: {fail_row['error_reason']}")
            assert fail_row['status'] == 'FAILED'
            assert 'invalid' in fail_row['error_reason'].lower() or '401' in fail_row['error_reason']
            print("PASS: Dispatch row stored as FAILED with real provider error.")
    
    # Restore original key
    os.environ['RESEND_API_KEY'] = key
    print("\nOriginal RESEND_API_KEY restored.")
    return True

if __name__ == '__main__':
    run_real_delivery()
