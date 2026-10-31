"""Database Fresh Clean Script
Clears all candidate logs, mock tests, attempts, suggestions, and resumes.
Creates a fresh default administrator account and preserves company blueprints.
"""
import os
import sqlite3
from datetime import UTC, datetime
from uuid import uuid4
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from app.core.security import hash_password

ADMIN_EMAIL = "s.j.ranjithan.07@gmail.com"
ADMIN_NAME = "Ranjithan S J"
ADMIN_PASSWORD = "password123"

DB_FILES = [
    os.path.join(os.path.dirname(__file__), 'placementai.db'),
    os.path.join(os.path.dirname(__file__), 'placementos.local.db'),
]

TABLES_TO_CLEAR = [
    'attempts',
    'submissions',
    'submission_results',
    'test_violations',
    'interview_sessions',
    'interview_answers',
    'evaluation_reports',
    'plans',
    'recovery_roadmaps',
    'roadmap_email_dispatches',
    'resumes',
    'suggestions',
    'email_outbox',
    'ai_usage',
    'ai_quota_counters',
    'user_logins',
    'company_best_scores',
    'company_selections',
    'password_reset_tokens',
    'admin_roles',
    'admin_user_settings',
    'profiles',
    'users'
]

def reset_db(db_path: str):
    if not os.path.exists(db_path):
        print(f"Skipping non-existent db: {db_path}")
        return

    print(f"\n--- Cleaning Database: {db_path} ---")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Get list of existing tables
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    existing_tables = set(r[0] for r in cursor.fetchall())

    for tbl in TABLES_TO_CLEAR:
        if tbl in existing_tables:
            cursor.execute(f"DELETE FROM {tbl}")
            print(f"  [CLEARED] {tbl}")

    # Create fresh Admin user
    now_iso = datetime.now(UTC).isoformat()
    admin_id = str(uuid4())
    pw_hash = hash_password(ADMIN_PASSWORD)

    if 'users' in existing_tables:
        cursor.execute(
            "INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)",
            (admin_id, ADMIN_NAME, ADMIN_EMAIL, pw_hash, now_iso, now_iso)
        )
        print(f"  [CREATED] Fresh Admin User: {ADMIN_EMAIL} (password: {ADMIN_PASSWORD})")

    if 'admin_roles' in existing_tables:
        cursor.execute(
            "INSERT INTO admin_roles (id, user_id, user_email, role, department, assigned_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (str(uuid4()), admin_id, ADMIN_EMAIL, 'SUPER_ADMIN', 'Computer Science', 'system', now_iso)
        )
        print("  [ASSIGNED] Role: SUPER_ADMIN")

    if 'profiles' in existing_tables:
        import json
        admin_profile = {
            'id': admin_id,
            'name': ADMIN_NAME,
            'email': ADMIN_EMAIL,
            'college': 'PlacementOS Institution',
            'department': 'Computer Science and Engineering',
            'targetRole': 'System Administrator',
            'plan': 'enterprise',
            'onboarding_completed': True
        }
        cursor.execute(
            "INSERT INTO profiles (user_id, payload) VALUES (?, ?)",
            (admin_id, json.dumps(admin_profile))
        )
        print("  [INITIALIZED] Admin Profile")

    conn.commit()
    conn.close()
    print(f"[DONE] Successfully reset {db_path}")

if __name__ == '__main__':
    for db_file in DB_FILES:
        reset_db(db_file)
    print("\nDatabase is completely clean and fresh for new users!")
