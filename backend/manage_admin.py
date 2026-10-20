"""PlacementOS — Secure Operator Administrator Provisioning CLI

Provides institutional operators a secure, authenticated command-line interface
to manage administrator roles, audit administrative accounts, and provision the
initial system administrator without exposing any secrets or public web endpoints.
"""

import argparse
import getpass
import os
import sys
from datetime import UTC, datetime
from uuid import uuid4

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.config import settings
from app.core.security import hash_password
from app.database import connection, dump, init_db

VALID_ROLES = ('SUPER_ADMIN', 'PLACEMENT_OFFICER', 'DEPT_COORDINATOR', 'QUESTION_MANAGER')


def list_admins():
    """Lists all configured administrators without exposing sensitive data."""
    init_db()
    print("=" * 80)
    print("PlacementOS — Verified Administrators & Roles")
    print("=" * 80)

    # 1. Configured via environment / settings
    env_admins = settings.admin_emails or []
    print(f"\n[1] Environment Configured Super Admins (ADMIN_EMAILS in .env): {len(env_admins)}")
    for email in env_admins:
        print(f"  * {email} -> SUPER_ADMIN (Root configuration)")

    # 2. Database provisioned admin roles
    with connection() as db:
        rows = db.execute(
            """SELECT ar.id, ar.user_id, ar.user_email, ar.role, ar.department,
                      ar.assigned_by, ar.created_at, u.name
               FROM admin_roles ar
               LEFT JOIN users u ON u.id = ar.user_id OR LOWER(u.email) = LOWER(ar.user_email)
               ORDER BY ar.created_at DESC"""
        ).fetchall()

    print(f"\n[2] Database Role Assignments (admin_roles table): {len(rows)}")
    if not rows:
        print("  (No additional administrative roles registered in database)")
    for r in rows:
        name = r['name'] or 'N/A'
        dept = r['department'] or 'Institution-wide'
        print(f"  * [{r['role']}] {r['user_email']} (Name: {name}, Dept: {dept})")
        print(f"    Assigned By: {r['assigned_by']} on {r['created_at']}")
    print("=" * 80)


def promote_user(email: str, role: str, department: str | None = None, assigned_by: str = 'system_operator'):
    """Promotes an existing registered user or provisions role for faculty/admin."""
    clean_email = email.strip().lower()
    clean_role = role.strip().upper()

    if clean_role not in VALID_ROLES:
        print(f"Error: Invalid role '{clean_role}'. Supported roles: {', '.join(VALID_ROLES)}", file=sys.stderr)
        sys.exit(1)

    init_db()
    now = datetime.now(UTC).isoformat()

    with connection() as db:
        user_row = db.execute('SELECT id, name FROM users WHERE LOWER(email) = ?', (clean_email,)).fetchone()
        user_id = user_row['id'] if user_row else f"admin_usr_{uuid4().hex[:12]}"
        user_name = user_row['name'] if user_row else 'Administrator'

        role_id = f"role_{uuid4().hex[:8]}"
        db.execute(
            """INSERT INTO admin_roles (id, user_id, user_email, role, department, assigned_by, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(user_id, role) DO UPDATE SET department=excluded.department, created_at=excluded.created_at""",
            (role_id, user_id, clean_email, clean_role, department or '', assigned_by, now)
        )

        # Ensure admin user settings record exists
        if user_row:
            db.execute(
                """INSERT INTO admin_user_settings (user_id, ai_daily_limit, suspended, updated_at)
                   VALUES (?, 500, 0, ?)
                   ON CONFLICT(user_id) DO UPDATE SET suspended=0, updated_at=excluded.updated_at""",
                (user_id, now)
            )

    print(f"[SUCCESS] User '{clean_email}' ({user_name}) successfully provisioned as {clean_role}.")
    if department:
        print(f"          Department: {department}")


def demote_user(email: str):
    """Revokes all database administrative privileges from an account."""
    clean_email = email.strip().lower()
    init_db()

    with connection() as db:
        res = db.execute('DELETE FROM admin_roles WHERE LOWER(user_email) = ?', (clean_email,)).rowcount

    if res > 0:
        print(f"[SUCCESS] Revoked {res} administrative role assignment(s) for '{clean_email}'.")
    else:
        print(f"[INFO] No administrative role assignments found in database for '{clean_email}'.")


def create_admin(email: str, name: str, role: str, department: str | None = None, password: str | None = None):
    """Creates a complete administrator user with secure password hashing."""
    clean_email = email.strip().lower()
    clean_name = name.strip()
    clean_role = role.strip().upper()

    if clean_role not in VALID_ROLES:
        print(f"Error: Invalid role '{clean_role}'. Supported roles: {', '.join(VALID_ROLES)}", file=sys.stderr)
        sys.exit(1)

    if not password:
        password = getpass.getpass(prompt=f"Enter secure password for '{clean_email}': ")
        confirm = getpass.getpass(prompt="Confirm secure password: ")
        if password != confirm:
            print("Error: Passwords do not match.", file=sys.stderr)
            sys.exit(1)

    if len(password) < 8:
        print("Error: Password must be at least 8 characters.", file=sys.stderr)
        sys.exit(1)

    init_db()
    now = datetime.now(UTC).isoformat()
    pwd_hash = hash_password(password)

    with connection() as db:
        existing = db.execute('SELECT id FROM users WHERE LOWER(email) = ?', (clean_email,)).fetchone()
        if existing:
            user_id = existing['id']
            db.execute(
                'UPDATE users SET name=?, password_hash=?, last_login_at=? WHERE id=?',
                (clean_name, pwd_hash, now, user_id)
            )
            print(f"[INFO] Existing user '{clean_email}' updated with new credentials.")
        else:
            user_id = str(uuid4())
            db.execute(
                'INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)',
                (user_id, clean_name, clean_email, pwd_hash, now, now)
            )
            profile_payload = {
                'id': user_id,
                'name': clean_name,
                'email': clean_email,
                'targetRole': 'Platform Administrator',
                'plan': 'enterprise',
                'onboarding_completed': True,
                'department': department or '',
            }
            db.execute('INSERT INTO profiles (user_id, payload) VALUES (?, ?)', (user_id, dump(profile_payload)))
            print(f"[INFO] Created new administrator user '{clean_email}'.")

        # Assign administrative role in admin_roles
        role_id = f"role_{uuid4().hex[:8]}"
        db.execute(
            """INSERT INTO admin_roles (id, user_id, user_email, role, department, assigned_by, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(user_id, role) DO UPDATE SET department=excluded.department, created_at=excluded.created_at""",
            (role_id, user_id, clean_email, clean_role, department or '', 'system_operator', now)
        )

        # Ensure not suspended
        db.execute(
            """INSERT INTO admin_user_settings (user_id, ai_daily_limit, suspended, updated_at)
               VALUES (?, 1000, 0, ?)
               ON CONFLICT(user_id) DO UPDATE SET suspended=0, updated_at=excluded.updated_at""",
            (user_id, now)
        )

    print(f"[SUCCESS] Administrator '{clean_email}' provisioned with role {clean_role}.")


def main():
    parser = argparse.ArgumentParser(description="PlacementOS — Secure Operator Administrator CLI")
    subparsers = parser.add_subparsers(dest="command", required=True)

    # list
    subparsers.add_parser("list", help="List all authorized administrators and roles")

    # promote
    promote_p = subparsers.add_parser("promote", help="Promote an existing account to an administrator role")
    promote_p.add_argument("--email", required=True, help="User email address to promote")
    promote_p.add_argument("--role", default="SUPER_ADMIN", choices=VALID_ROLES, help="Administrative role")
    promote_p.add_argument("--department", default=None, help="Assigned college department")

    # demote
    demote_p = subparsers.add_parser("demote", help="Revoke administrative roles from an account")
    demote_p.add_argument("--email", required=True, help="User email address to demote")

    # create-admin
    create_p = subparsers.add_parser("create-admin", help="Provision a new administrator account securely")
    create_p.add_argument("--email", required=True, help="Admin email address")
    create_p.add_argument("--name", required=True, help="Admin full name")
    create_p.add_argument("--role", default="SUPER_ADMIN", choices=VALID_ROLES, help="Administrative role")
    create_p.add_argument("--department", default=None, help="Assigned college department")
    create_p.add_argument("--password-stdin", action="store_true", help="Read password from standard input (automation)")

    args = parser.parse_args()

    if args.command == "list":
        list_admins()
    elif args.command == "promote":
        promote_user(args.email, args.role, args.department)
    elif args.command == "demote":
        demote_user(args.email)
    elif args.command == "create-admin":
        pwd = None
        if args.password_stdin:
            pwd = sys.stdin.read().strip()
        create_admin(args.email, args.name, args.role, args.department, password=pwd)


if __name__ == "__main__":
    main()
