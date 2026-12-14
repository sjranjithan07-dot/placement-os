from datetime import UTC, datetime
from hashlib import sha256
import json
import secrets
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen
import logging
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException, Request as FastAPIRequest
from fastapi.responses import RedirectResponse
from ..core.config import settings
from ..core.security import decode_token_claims, hash_password, issue_oauth_state, issue_token, pkce_challenge, verify_oauth_state, verify_password
from ..database import connection, dump, load
from ..schemas import AdminKeyLoginIn, ForgotPasswordIn, LoginIn, ProfileUpdate, RegisterIn, ResetPasswordIn, SupabaseSyncIn
from ..services.email_outbox import deliver_due
from ..services.welcome_email import send_welcome_email
from .deps import current_user

log = logging.getLogger(__name__)
router = APIRouter(prefix='/api/auth', tags=['authentication'])
onboarding_router = APIRouter(prefix='/api/onboarding', tags=['onboarding'])

def safe_user(row: dict, profile_payload: dict | None = None, force_student: bool = False) -> dict:
    data = {key: row[key] for key in ('id','name','email','created_at','last_login_at') if key in row}
    email = str(row.get('email', '')).lower().strip()
    user_id = str(row.get('id', ''))

    if force_student:
        data['role'] = 'student'
        data['admin_role'] = None
        data['onboarding_completed'] = False
        return data

    if settings.admin_emails and email in settings.admin_emails:
        data['role'] = 'admin'
        data['admin_role'] = 'SUPER_ADMIN'
        data['onboarding_completed'] = True
        return data

    try:
        with connection() as db:
            role_row = db.execute(
                '''SELECT role, department FROM admin_roles
                   WHERE user_id = ? OR LOWER(user_email) = ?
                   ORDER BY CASE UPPER(role)
                       WHEN 'SUPER_ADMIN' THEN 1
                       WHEN 'PLACEMENT_OFFICER' THEN 2
                       WHEN 'DEPT_COORDINATOR' THEN 3
                       ELSE 4
                   END, created_at DESC, id ASC''',
                (user_id, email)
            ).fetchone()
            if role_row:
                data['role'] = 'admin'
                data['admin_role'] = role_row['role']
                data['department'] = role_row['department']
                data['onboarding_completed'] = True
                return data
    except Exception:
        pass

    data['role'] = 'student'
    data['admin_role'] = None
    if profile_payload is not None:
        data['onboarding_completed'] = bool(profile_payload.get('onboarding_completed', False))
    else:
        data['onboarding_completed'] = False
    return data


@router.get('/onboarding/status')
@onboarding_router.get('/status')
def onboarding_status(user: dict = Depends(current_user)):
    with connection() as db:
        prow = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        pdata = load(prow['payload']) if prow else {}
    is_admin = user.get('role') == 'admin' or str(user.get('email', '')).lower() in settings.admin_emails
    completed = True if is_admin else bool(pdata.get('onboarding_completed', False))
    return {'data': {'onboardingCompleted': completed, 'onboarding_completed': completed, 'profile': pdata}, 'status': 200}

@router.post('/admin-key-login')
def admin_key_login(payload: AdminKeyLoginIn):
    """Authenticate administrator directly via secret key without requiring email or password."""
    import os
    key = payload.admin_key.strip()
    # Require explicit server configuration for admin secret key access
    configured_admin_key = os.getenv('ADMIN_SECRET_KEY') or (
        settings.secret if settings.secret not in {'development-only-change-before-deploying', 'secret', 'admin', ''} else None
    )
    if not configured_admin_key or not secrets.compare_digest(key, configured_admin_key):
        raise HTTPException(401, 'Invalid Admin Secret Key. Access denied.')

    now = datetime.now(UTC).isoformat()
    if not settings.admin_emails:
        raise HTTPException(500, 'ADMIN_EMAILS is not configured on the server.')
    admin_email = settings.admin_emails[0]
    with connection() as db:
        row = db.execute('SELECT * FROM users WHERE email=?', (admin_email,)).fetchone()
        if not row:
            admin_id = str(uuid4())
            admin_user = {
                'id': admin_id,
                'name': 'System Administrator',
                'email': admin_email,
                'password_hash': hash_password(secrets.token_urlsafe(32)),
                'created_at': now,
                'last_login_at': now,
            }
            db.execute('INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (:id,:name,:email,:password_hash,:created_at,:last_login_at)', admin_user)
            db.execute('INSERT INTO profiles VALUES (?,?)', (admin_id, dump({'id': admin_id, 'name': admin_user['name'], 'email': admin_email, 'targetRole': 'System Administrator', 'plan': 'enterprise', 'onboarding_completed': True})))
        else:
            admin_user = dict(row)
            db.execute('UPDATE users SET last_login_at=? WHERE id=?', (now, admin_user['id']))
        admin_user['last_login_at'] = now
        token = issue_token(admin_user['id'])

    user_data = safe_user(admin_user)
    user_data['role'] = 'admin'
    user_data['onboarding_completed'] = True
    return {'data': {'user': user_data, 'token': token}, 'status': 200}

@router.post('/register', status_code=201)
def register(payload: RegisterIn):
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        if db.execute('SELECT 1 FROM users WHERE email=?',(payload.email.lower(),)).fetchone():
            raise HTTPException(409,'An account with this email already exists')
        user = {
            'id': str(uuid4()),
            'name': payload.name.strip(),
            'email': payload.email.lower(),
            'password_hash': hash_password(payload.password),
            'created_at': now,
            'last_login_at': now,
        }
        db.execute('INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (:id,:name,:email,:password_hash,:created_at,:last_login_at)', user)
        db.execute('INSERT INTO user_logins VALUES (?,?,?,?)', (str(uuid4()), user['id'], user['email'], now))
        profile = {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'phone': '',
            'college': '',
            'department': '',
            'studyYear': '',
            'careerGoal': '',
            'targetRole': '',
            'targetCompany': '',
            'targetCompanies': [],
            'preferredLanguage': '',
            'skills': [],
            'experienceLevel': '',
            'projectName': '',
            'projectDesc': '',
            'projectTech': '',
            'githubRepo': '',
            'resumeFile': '',
            'interviewType': '',
            'difficultyLevel': '',
            'dailyPrepTime': '',
            'mainGoal': '',
            'scores': {},
            'projects': [],
            'internships': [],
            'plan': 'pro',
            'onboarding_completed': False,
        }
        db.execute('INSERT INTO profiles VALUES (?,?)',(user['id'],dump(profile)))

    # Welcome email is dispatched after the candidate completes the 6-step onboarding calibration.
    return {'data':{'user':safe_user(user, profile, force_student=True),'token':issue_token(user['id'])},'status':201}


@router.post('/login')
def login(payload: LoginIn):
    now = datetime.now(UTC).isoformat()
    clean_email = payload.email.lower()
    with connection() as db:
        row = db.execute('SELECT * FROM users WHERE email=?',(clean_email,)).fetchone()
        if not row and clean_email == 'student@placementos.ai' and payload.password == 'student123':
            # Auto-provision advertised Candidate Demo account on demand
            demo_user = {
                'id': str(uuid4()),
                'name': 'Demo Candidate',
                'email': clean_email,
                'password_hash': hash_password(payload.password),
                'created_at': now,
                'last_login_at': now,
            }
            db.execute('INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (:id,:name,:email,:password_hash,:created_at,:last_login_at)', demo_user)
            demo_profile = {
                'id': demo_user['id'], 'name': demo_user['name'], 'email': clean_email,
                'targetRole': 'Software Engineer', 'targetCompanies': [],
                'scores': {}, 'skills': [], 'projects': [], 'internships': [],
                'plan': 'pro', 'onboarding_completed': False,
            }
            db.execute('INSERT INTO profiles VALUES (?,?)', (demo_user['id'], dump(demo_profile)))
            row = db.execute('SELECT * FROM users WHERE email=?', (clean_email,)).fetchone()
        if not row or not verify_password(payload.password,row['password_hash']):
            raise HTTPException(401,'Invalid email or password')
        user = dict(row)
        db.execute('UPDATE users SET last_login_at=? WHERE id=?', (now, user['id']))
        db.execute('INSERT INTO user_logins VALUES (?,?,?,?)', (str(uuid4()), user['id'], user['email'], now))
        user['last_login_at'] = now
        prow = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        profile_data = load(prow['payload']) if prow else {'onboarding_completed': False}

    # Ensure welcome email is delivered/queued if not already recorded
    try:
        send_welcome_email(user['id'], user.get('name', ''), user['email'])
    except Exception as exc:
        log.warning("Non-blocking welcome email check during login: %s", exc)

    return {'data':{'user':safe_user(user, profile_data),'token':issue_token(user['id'])},'status':200}

@router.post('/admin-login')
def admin_login(payload: LoginIn):
    """Dedicated authentication gateway exclusively for institutional administrators and coordinators."""
    now = datetime.now(UTC).isoformat()
    clean_email = payload.email.lower().strip()
    with connection() as db:
        row = db.execute('SELECT * FROM users WHERE LOWER(email)=?', (clean_email,)).fetchone()
        if not row or not verify_password(payload.password, row['password_hash']):
            raise HTTPException(401, 'Invalid administrative credentials')
        user = dict(row)

        # Verify administrative role
        is_configured_admin = bool(settings.admin_emails and clean_email in [e.lower() for e in settings.admin_emails])
        role_row = db.execute(
            '''SELECT role, department FROM admin_roles
               WHERE user_id = ? OR LOWER(user_email) = ?
               ORDER BY CASE UPPER(role)
                   WHEN 'SUPER_ADMIN' THEN 1
                   WHEN 'PLACEMENT_OFFICER' THEN 2
                   WHEN 'DEPT_COORDINATOR' THEN 3
                   ELSE 4
               END, created_at DESC, id ASC''',
            (user['id'], clean_email)
        ).fetchone()

        if not is_configured_admin and not role_row:
            raise HTTPException(
                403,
                'Access denied. This portal is strictly restricted to authorized institutional administrators and faculty coordinators.'
            )

        admin_role = 'SUPER_ADMIN' if is_configured_admin else role_row['role']
        department = None if is_configured_admin else role_row['department']

        db.execute('UPDATE users SET last_login_at=? WHERE id=?', (now, user['id']))
        db.execute('INSERT INTO user_logins VALUES (?,?,?,?)', (str(uuid4()), user['id'], user['email'], now))
        user['last_login_at'] = now

        user_info = safe_user(user)
        user_info['role'] = 'admin'
        user_info['admin_role'] = admin_role
        user_info['department'] = department

    return {
        'data': {
            'user': user_info,
            'token': issue_token(user['id']),
        },
        'status': 200,
    }

@router.post('/forgot-password', status_code=202)
def forgot_password(payload: ForgotPasswordIn):
    """Issue a short-lived, single-use reset link without exposing account existence."""
    now = datetime.now(UTC)
    with connection() as db:
        row = db.execute('SELECT id FROM users WHERE email=?', (payload.email.lower(),)).fetchone()
        if row:
            raw_token = secrets.token_urlsafe(48)
            expires = datetime.fromtimestamp(now.timestamp() + settings.password_reset_ttl_minutes * 60, UTC).isoformat()
            db.execute('DELETE FROM password_reset_tokens WHERE user_id=? AND used_at IS NULL', (row['id'],))
            db.execute(
                'INSERT INTO password_reset_tokens VALUES (?,?,?,?,?,?)',
                (str(uuid4()), row['id'], sha256(raw_token.encode()).hexdigest(), expires, None, now.isoformat()),
            )
            reset_url = f'{settings.frontend_url.rstrip("/")}/reset-password?token={quote(raw_token)}'
            db.execute(
                'INSERT INTO email_outbox VALUES (?,?,?,?,?,?,?,?,?)',
                (
                    str(uuid4()), row['id'], 'PASSWORD_RESET', 'Reset your PlacementOS password',
                    f'Use this secure link to reset your PlacementOS password. It expires in {settings.password_reset_ttl_minutes} minutes:\n\n{reset_url}\n\nIf you did not request this, you can ignore this email.',
                    now.isoformat(), None, 'PENDING', now.isoformat(),
                ),
            )
    # Best effort only; both known and unknown email addresses receive the same response.
    deliver_due()
    return {'data': {'message': 'If an account exists for that email, a password reset link has been sent.'}, 'status': 202}

@router.post('/reset-password')
def reset_password(payload: ResetPasswordIn):
    token_hash = sha256(payload.token.encode()).hexdigest()
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        reset = db.execute(
            'SELECT * FROM password_reset_tokens WHERE token_hash=? AND used_at IS NULL AND expires_at>?',
            (token_hash, now),
        ).fetchone()
        if not reset:
            raise HTTPException(400, 'This password reset link is invalid or has expired.')
        db.execute('UPDATE users SET password_hash=? WHERE id=?', (hash_password(payload.password), reset['user_id']))
        db.execute('UPDATE password_reset_tokens SET used_at=? WHERE user_id=? AND used_at IS NULL', (now, reset['user_id']))
    return {'data': {'message': 'Password updated. You can now sign in.'}, 'status': 200}

@router.get('/google')
def google_login(request: FastAPIRequest):
    if not settings.google_client_id:
        raise HTTPException(503, 'Google sign-in is not configured. Add GOOGLE_CLIENT_ID to backend/.env.')

    # Preserve client host (localhost:5173 vs 127.0.0.1:5173) so session aligns seamlessly
    referer = request.headers.get('referer') or ''
    origin = request.headers.get('origin') or ''
    frontend_base = settings.frontend_url
    if '127.0.0.1:5173' in referer or '127.0.0.1:5173' in origin:
        frontend_base = 'http://127.0.0.1:5173'
    elif 'localhost:5173' in referer or 'localhost:5173' in origin:
        frontend_base = 'http://localhost:5173'

    nonce = secrets.token_urlsafe(24)
    verifier = secrets.token_urlsafe(64)
    # Cryptographically embed verifier and origin in the HMAC-signed state token
    # so cookie-dropping across 127.0.0.1 and localhost cannot break authentication
    state = issue_oauth_state({
        'nonce': nonce,
        'verifier': verifier,
        'origin': frontend_base,
    })

    query = urlencode({
        'client_id': settings.google_client_id,
        'redirect_uri': settings.google_redirect_uri,
        'response_type': 'code',
        'scope': 'openid email profile',
        'state': state,
        'prompt': 'select_account',
        'code_challenge': pkce_challenge(verifier),
        'code_challenge_method': 'S256'
    })
    response = RedirectResponse(f'https://accounts.google.com/o/oauth2/v2/auth?{query}', status_code=302)
    response.set_cookie('placementos_oauth_state', nonce, httponly=True, samesite='lax', max_age=600, secure=settings.google_redirect_uri.startswith('https://'))
    response.set_cookie('placementos_oauth_verifier', verifier, httponly=True, samesite='lax', max_age=600, secure=settings.google_redirect_uri.startswith('https://'))
    response.set_cookie('placementos_oauth_origin', frontend_base, httponly=True, samesite='lax', max_age=600, secure=settings.google_redirect_uri.startswith('https://'))
    return response

@router.get('/google/callback')
def google_callback(request: FastAPIRequest, code: str | None = None, state: str | None = None, error: str | None = None):
    # Recover and verify cryptographically signed state claims
    state_claims = {}
    if state:
        try:
            state_claims = verify_oauth_state(state)
        except Exception:
            state_claims = {}

    frontend_base = state_claims.get('origin') or request.cookies.get('placementos_oauth_origin') or settings.frontend_url

    if error:
        err_msg = 'Google sign-in was cancelled.' if any(k in str(error).lower() for k in ('cancel', 'access_denied')) else f'Google sign-in error: {error}'
        response = RedirectResponse(f'{frontend_base}/login?{urlencode({"error": err_msg})}', status_code=302)
        response.delete_cookie('placementos_oauth_state')
        response.delete_cookie('placementos_oauth_verifier')
        response.delete_cookie('placementos_oauth_origin')
        return response

    # Pull PKCE verifier from state claims first, fallback to cookie
    verifier = state_claims.get('verifier') or request.cookies.get('placementos_oauth_verifier')
    if not code or not verifier:
        response = RedirectResponse(f'{frontend_base}/login?{urlencode({"error": "Google sign-in session expired. Please try again."})}', status_code=302)
        response.delete_cookie('placementos_oauth_state')
        response.delete_cookie('placementos_oauth_verifier')
        response.delete_cookie('placementos_oauth_origin')
        return response

    if not settings.google_client_id:
        response = RedirectResponse(f'{frontend_base}/login?{urlencode({"error": "Google sign-in is not configured."})}', status_code=302)
        return response

    try:
        token_payload = {
            'code': code,
            'client_id': settings.google_client_id,
            'redirect_uri': settings.google_redirect_uri,
            'grant_type': 'authorization_code',
            'code_verifier': verifier
        }
        if settings.google_client_secret:
            token_payload['client_secret'] = settings.google_client_secret
        token_request = Request('https://oauth2.googleapis.com/token', data=urlencode(token_payload).encode(), headers={'Content-Type': 'application/x-www-form-urlencoded'}, method='POST')
        with urlopen(token_request, timeout=15) as res: access_token = json.loads(res.read().decode())['access_token']
        profile_request = Request('https://openidconnect.googleapis.com/v1/userinfo', headers={'Authorization': f'Bearer {access_token}'})
        with urlopen(profile_request, timeout=15) as res: identity = json.loads(res.read().decode())
    except Exception as oauth_error:
        response = RedirectResponse(f'{frontend_base}/login?{urlencode({"error": "Google identity verification failed. Please try again."})}', status_code=302)
        response.delete_cookie('placementos_oauth_state')
        response.delete_cookie('placementos_oauth_verifier')
        response.delete_cookie('placementos_oauth_origin')
        return response

    email = str(identity.get('email', '')).lower().strip()
    if not email or identity.get('email_verified') is not True:
        response = RedirectResponse(f'{frontend_base}/login?{urlencode({"error": "Google did not provide a verified email address."})}', status_code=302)
        return response

    name = str(identity.get('name') or email.split('@')[0]).strip()[:100]
    now = datetime.now(UTC).isoformat()
    is_new_user = False
    with connection() as db:
        row = db.execute('SELECT * FROM users WHERE email=?', (email,)).fetchone()
        if row:
            user = dict(row)
            db.execute('UPDATE users SET last_login_at=? WHERE id=?', (now, user['id']))
            db.execute('INSERT INTO user_logins VALUES (?,?,?,?)', (str(uuid4()), user['id'], user['email'], now))
            user['last_login_at'] = now
            prof_row = db.execute('SELECT user_id FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
            if not prof_row:
                profile = {'id': user['id'], 'name': user['name'], 'email': user['email'], 'targetRole': 'Software Engineer', 'targetCompanies': [], 'scores': {}, 'skills': [], 'projects': [], 'internships': [], 'plan': 'pro'}
                db.execute('INSERT INTO profiles VALUES (?,?)', (user['id'], dump(profile)))
        else:
            is_new_user = True
            user = {'id': str(uuid4()), 'name': name, 'email': email, 'password_hash': f"oauth:{identity.get('sub', '')}", 'created_at': now, 'last_login_at': now}
            db.execute('INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (:id,:name,:email,:password_hash,:created_at,:last_login_at)', user)
            db.execute('INSERT INTO user_logins VALUES (?,?,?,?)', (str(uuid4()), user['id'], user['email'], now))
            profile = {'id': user['id'], 'name': user['name'], 'email': user['email'], 'targetRole': 'Software Engineer', 'targetCompanies': [], 'scores': {}, 'skills': [], 'projects': [], 'internships': [], 'plan': 'pro'}
            db.execute('INSERT INTO profiles VALUES (?,?)', (user['id'], dump(profile)))

    if is_new_user:
        try:
            send_welcome_email(user['id'], user['name'], user['email'])
        except Exception as exc:
            log.warning("Non-blocking welcome email error during google oauth signup for %s: %s", user['id'], exc)

    target = f'{frontend_base}/auth/google/callback?{urlencode({"token": issue_token(user["id"])})}'
    response = RedirectResponse(target, status_code=302)
    response.delete_cookie('placementos_oauth_state')
    response.delete_cookie('placementos_oauth_verifier')
    response.delete_cookie('placementos_oauth_origin')
    return response

@router.post('/supabase-sync')
def supabase_sync(payload: SupabaseSyncIn):
    """Synchronize a Supabase Google OAuth session token with the shared PlacementOS database."""
    try:
        claims = decode_token_claims(payload.access_token)
        user_id = str(claims.get('sub') or '')
        email = str(claims.get('email') or '').strip().lower()
        if not user_id or not email:
            raise HTTPException(400, 'Supabase token missing required claims')
        user_meta = claims.get('user_metadata') or {}
        name = user_meta.get('full_name') or user_meta.get('name') or email.split('@')[0]
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(401, f'Invalid Supabase session token: {exc}')

    now = datetime.now(UTC).isoformat()
    is_new = False
    with connection() as db:
        row = db.execute('SELECT * FROM users WHERE id=? OR LOWER(email)=?', (user_id, email)).fetchone()
        if not row:
            is_new = True
            user = {
                'id': user_id,
                'name': name,
                'email': email,
                'password_hash': 'supabase:google',
                'created_at': now,
                'last_login_at': now,
            }
            db.execute('INSERT INTO users (id, name, email, password_hash, created_at, last_login_at) VALUES (:id,:name,:email,:password_hash,:created_at,:last_login_at)', user)
            db.execute('INSERT INTO user_logins VALUES (?,?,?,?)', (str(uuid4()), user_id, email, now))
            initial_profile = {
                'id': user_id, 'name': name, 'email': email,
                'targetRole': 'Software Engineer', 'targetCompanies': [],
                'scores': {}, 'skills': [], 'projects': [], 'internships': [],
                'plan': 'pro', 'onboarding_completed': False
            }
            db.execute('INSERT INTO profiles VALUES (?,?)', (user_id, dump(initial_profile)))
            pdata = initial_profile
        else:
            user = dict(row)
            db.execute('UPDATE users SET last_login_at=? WHERE id=?', (now, user['id']))
            prow = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
            pdata = load(prow['payload']) if prow else {'onboarding_completed': False}

    if is_new:
        try:
            send_welcome_email(user['id'], user['name'], user['email'])
        except Exception as exc:
            log.warning("Welcome email error during supabase sync for %s: %s", user['id'], exc)

    return {'data': {'user': safe_user(user, pdata), 'token': payload.access_token}, 'status': 200}

@router.get('/me')
def me(user: dict = Depends(current_user)):
    with connection() as db:
        prow = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        pdata = load(prow['payload']) if prow else {}
    user_out = dict(user)
    is_admin = user_out.get('role') == 'admin' or str(user_out.get('email', '')).lower() in settings.admin_emails
    user_out['onboarding_completed'] = True if is_admin else bool(pdata.get('onboarding_completed', False))
    return {'data': user_out, 'status': 200}

@router.delete('/me', status_code=204)
def delete_my_account(user: dict = Depends(current_user)):
    """Privacy deletion: remove all candidate-owned records before the account row."""
    with connection() as db:
        for table in ('password_reset_tokens', 'ai_usage', 'ai_quota_counters', 'question_exposures', 'email_outbox', 'plans', 'attempts', 'resumes', 'profiles'):
            db.execute(f'DELETE FROM {table} WHERE user_id=?', (user['id'],))
        db.execute('DELETE FROM users WHERE id=?', (user['id'],))
    return None

@router.post('/reset-all-candidate-data', status_code=200)
def reset_all_candidate_data(user: dict = Depends(current_user)):
    """Clear all candidate student accounts, logins, and test sessions so the system is completely fresh."""
    if user.get('role') != 'admin':
        raise HTTPException(403, 'Administrator access is required to reset candidate data.')

    with connection() as db:
        for table in (
            'user_logins', 'resumes', 'question_exposures', 'email_outbox',
            'historical_reports', 'attempts', 'recovery_roadmaps', 'interview_sessions',
            'interview_answers', 'evaluation_reports', 'company_best_scores',
            'submissions', 'submission_results', 'test_violations', 'plans',
            'company_selections', 'password_reset_tokens', 'feedback', 'audit_logs'
        ):
            try:
                db.execute(f'DELETE FROM [{table}]')
            except Exception:
                pass
        try:
            db.execute("DELETE FROM profiles WHERE user_id NOT IN (SELECT id FROM users WHERE role='admin')")
        except Exception:
            pass
        try:
            db.execute("DELETE FROM users WHERE role != 'admin' AND email NOT LIKE '%admin%'")
        except Exception:
            pass
    return {'data': {'message': 'All candidate logins and assessment records have been reset to fresh state.'}, 'status': 200}


profile_router = APIRouter(prefix='/api/profile', tags=['candidate profile'])
@profile_router.get('')
def profile(user: dict = Depends(current_user)):
    with connection() as db:
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?',(user['id'],)).fetchone()
        if not row:
            initial = {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'targetRole': '',
                'targetCompanies': [],
                'scores': {},
                'skills': [],
                'projects': [],
                'internships': [],
                'plan': 'pro',
                'onboarding_completed': False,
            }
            db.execute('INSERT INTO profiles VALUES (?,?)', (user['id'], dump(initial)))
            return {'data': initial, 'status': 200}
    return {'data': load(row['payload']), 'status': 200}

@profile_router.put('')
@profile_router.patch('')
def update_profile(payload: ProfileUpdate, user: dict = Depends(current_user)):
    with connection() as db:
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?',(user['id'],)).fetchone()
        if not row:
            current = {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'targetRole': '',
                'targetCompanies': [],
                'scores': {},
                'skills': [],
                'projects': [],
                'internships': [],
                'plan': 'pro',
                'onboarding_completed': False,
            }
            db.execute('INSERT INTO profiles VALUES (?,?)', (user['id'], dump(current)))
        else:
            current = load(row['payload'])

        updates = {key: value for key, value in payload.model_dump().items() if value is not None}
        if 'onboardingCompleted' in updates and 'onboarding_completed' not in updates:
            updates['onboarding_completed'] = updates['onboardingCompleted']
        elif 'onboarding_completed' in updates and 'onboardingCompleted' not in updates:
            updates['onboardingCompleted'] = updates['onboarding_completed']

        was_onboarded = bool(current.get('onboarding_completed') or current.get('onboardingCompleted'))
        now_onboarded = bool(updates.get('onboarding_completed') or updates.get('onboardingCompleted'))

        current.update(updates)
        current['id'] = user['id']
        current['email'] = user['email']
        db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(current), user['id']))
        if payload.name:
            db.execute('UPDATE users SET name=? WHERE id=?', (payload.name.strip(), user['id']))

    # Dispatches welcome email upon finishing the 6-step calibration onboarding
    if now_onboarded and not was_onboarded:
        try:
            send_welcome_email(user['id'], current.get('name') or user['name'], user['email'])
        except Exception as exc:
            log.warning("Welcome email error upon onboarding completion for %s: %s", user['id'], exc)

    return {'data': current, 'status': 200}
