import hmac
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from ..core.config import settings
from ..database import connection
from ..core.security import decode_token, decode_token_claims

bearer = HTTPBearer(auto_error=False)
def current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> dict:
    if not credentials: raise HTTPException(401, 'Authentication required')
    token_str = credentials.credentials
    user_id = decode_token(token_str)
    with connection() as db:
        row = db.execute('SELECT id,name,email,created_at FROM users WHERE id=?',(user_id,)).fetchone()
        if not row:
            from datetime import datetime, UTC
            from ..database import dump
            try:
                # Claims are already cryptographically verified by decode_token above
                claims = decode_token_claims(token_str)
                email = str(claims.get('email', '')).strip().lower()
                metadata = claims.get('user_metadata') or {}
                name = metadata.get('full_name') or metadata.get('name') or claims.get('name') or (email.split('@')[0] if email else 'Student')
                now = datetime.now(UTC).isoformat()
                if email:
                    existing = db.execute('SELECT id,name,email,created_at FROM users WHERE id=? OR LOWER(email)=?', (user_id, email)).fetchone()
                    if existing:
                        row = existing
                if not row:
                    clean_email = email if email else f"user_{user_id[:8]}@placementos.local"
                    app_metadata = claims.get('app_metadata') or {}
                    provider = str(app_metadata.get('provider') or 'session').strip().lower()
                    if not provider.isalnum():
                        provider = 'session'
                    db.execute(
                        'INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)',
                        (user_id, name, clean_email, f'supabase:{provider}', now, now)
                    )
                    default_profile = {
                        'id': user_id, 'name': name, 'email': clean_email,
                        'targetRole': 'Software Engineer', 'targetCompanies': [],
                        'scores': {}, 'skills': [], 'projects': [], 'internships': [],
                        'plan': 'pro', 'onboarding_completed': False
                    }
                    db.execute('INSERT INTO profiles (user_id, payload) VALUES (?, ?)', (user_id, dump(default_profile)))
                    row = {'id': user_id, 'name': name, 'email': clean_email, 'created_at': now}
            except Exception:
                pass

        if not row: raise HTTPException(401, 'Session user no longer exists')
        settings_row = db.execute('SELECT suspended FROM admin_user_settings WHERE user_id=?', (user_id,)).fetchone()
        if settings_row and settings_row['suspended']:
            raise HTTPException(403, 'This account has been suspended. Contact support if you think this is a mistake.')

        data = dict(row)
        user_email = str(data.get('email', '')).lower().strip()

        # Check configured admin emails
        if settings.admin_emails and user_email in settings.admin_emails:
            data['role'] = 'admin'
            data['admin_role'] = 'SUPER_ADMIN'
            return data

        # Check database admin_roles table
        role_row = db.execute(
            '''SELECT role, department FROM admin_roles
               WHERE user_id = ? OR LOWER(user_email) = ?
               ORDER BY CASE UPPER(role)
                   WHEN 'SUPER_ADMIN' THEN 1
                   WHEN 'PLACEMENT_OFFICER' THEN 2
                   WHEN 'DEPT_COORDINATOR' THEN 3
                   ELSE 4
               END, created_at DESC, id ASC''',
            (user_id, user_email)
        ).fetchone()

        if role_row:
            data['role'] = 'admin'
            data['admin_role'] = role_row['role']
            data['department'] = role_row['department']
        else:
            data['role'] = 'student'
            data['admin_role'] = None

    return data

get_current_user = current_user



def authenticated_caller_or_service(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer)
) -> dict:
    """Verifies that the request comes from an authenticated candidate, admin, or internal service."""
    # 1. Check internal service key (e.g. from Spring Boot institutional service)
    internal_key = request.headers.get('x-internal-service-key') or request.headers.get('x-service-key')
    if internal_key and hmac.compare_digest(internal_key, settings.secret):
        return {
            'id': 'internal_service',
            'role': 'internal_service',
            'email': settings.email_from,
            'name': 'PlacementOS Internal Service'
        }

    # 2. Check user bearer token
    if credentials:
        return current_user(credentials)

    raise HTTPException(401, 'Authentication required to dispatch notifications')
