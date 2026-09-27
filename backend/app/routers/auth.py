from datetime import UTC, datetime
from hashlib import sha256
import json
import secrets
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException, Request as FastAPIRequest
from fastapi.responses import RedirectResponse
from ..core.config import settings
from ..core.security import hash_password, issue_oauth_state, issue_token, pkce_challenge, verify_oauth_state, verify_password
from ..database import connection, dump, load
from ..schemas import ForgotPasswordIn, LoginIn, ProfileUpdate, RegisterIn, ResetPasswordIn
from ..services.email_outbox import deliver_due
from .deps import current_user

router = APIRouter(prefix='/api/auth', tags=['authentication'])
def safe_user(row: dict) -> dict: return {key: row[key] for key in ('id','name','email','created_at') if key in row}

@router.post('/register', status_code=201)
def register(payload: RegisterIn):
    with connection() as db:
        if db.execute('SELECT 1 FROM users WHERE email=?',(payload.email.lower(),)).fetchone(): raise HTTPException(409,'An account with this email already exists')
        user = {'id':str(uuid4()),'name':payload.name.strip(),'email':payload.email.lower(),'password_hash':hash_password(payload.password),'created_at':datetime.now(UTC).isoformat()}
        db.execute('INSERT INTO users VALUES (:id,:name,:email,:password_hash,:created_at)',user)
        profile = {'id':user['id'],'name':user['name'],'email':user['email'],'targetRole':'Software Engineer','targetCompanies':[],'scores':{},'skills':[],'projects':[],'internships':[]}
        db.execute('INSERT INTO profiles VALUES (?,?)',(user['id'],dump(profile)))
    return {'data':{'user':safe_user(user),'token':issue_token(user['id'])},'status':201}

@router.post('/login')
def login(payload: LoginIn):
    with connection() as db: row = db.execute('SELECT * FROM users WHERE email=?',(payload.email.lower(),)).fetchone()
    if not row or not verify_password(payload.password,row['password_hash']): raise HTTPException(401,'Invalid email or password')
    user = dict(row); return {'data':{'user':safe_user(user),'token':issue_token(user['id'])},'status':200}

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
def google_login():
    if not settings.google_client_id:
        raise HTTPException(503, 'Google sign-in is not configured. Add GOOGLE_CLIENT_ID to backend/.env.')
    nonce = secrets.token_urlsafe(24)
    verifier = secrets.token_urlsafe(64)
    query = urlencode({'client_id': settings.google_client_id, 'redirect_uri': settings.google_redirect_uri, 'response_type': 'code', 'scope': 'openid email profile', 'state': issue_oauth_state(nonce), 'prompt': 'select_account', 'code_challenge': pkce_challenge(verifier), 'code_challenge_method': 'S256'})
    response = RedirectResponse(f'https://accounts.google.com/o/oauth2/v2/auth?{query}', status_code=302)
    response.set_cookie('placementos_oauth_state', nonce, httponly=True, samesite='lax', max_age=600, secure=settings.google_redirect_uri.startswith('https://'))
    response.set_cookie('placementos_oauth_verifier', verifier, httponly=True, samesite='lax', max_age=600, secure=settings.google_redirect_uri.startswith('https://'))
    return response

@router.get('/google/callback')
def google_callback(request: FastAPIRequest, code: str | None = None, state: str | None = None, error: str | None = None):
    if error:
        raise HTTPException(400, f'Google sign-in was cancelled or denied: {error}')
    verifier = request.cookies.get('placementos_oauth_verifier')
    if not code or not state or not verifier or verify_oauth_state(state) != request.cookies.get('placementos_oauth_state'):
        raise HTTPException(400, 'Google sign-in state could not be verified. Please try again.')
    if not settings.google_client_id:
        raise HTTPException(503, 'Google sign-in is not configured.')
    try:
        token_payload = {'code': code, 'client_id': settings.google_client_id, 'redirect_uri': settings.google_redirect_uri, 'grant_type': 'authorization_code', 'code_verifier': verifier}
        if settings.google_client_secret:
            token_payload['client_secret'] = settings.google_client_secret
        token_request = Request('https://oauth2.googleapis.com/token', data=urlencode(token_payload).encode(), headers={'Content-Type': 'application/x-www-form-urlencoded'}, method='POST')
        with urlopen(token_request, timeout=15) as response: access_token = json.loads(response.read().decode())['access_token']
        profile_request = Request('https://openidconnect.googleapis.com/v1/userinfo', headers={'Authorization': f'Bearer {access_token}'})
        with urlopen(profile_request, timeout=15) as response: identity = json.loads(response.read().decode())
    except Exception as oauth_error:
        raise HTTPException(502, 'Google identity verification failed. Please try again.') from oauth_error
    email = str(identity.get('email', '')).lower().strip()
    if not email or identity.get('email_verified') is not True:
        raise HTTPException(400, 'Google did not provide a verified email address.')
    name = str(identity.get('name') or email.split('@')[0]).strip()[:100]
    with connection() as db:
        row = db.execute('SELECT * FROM users WHERE email=?', (email,)).fetchone()
        if row: user = dict(row)
        else:
            user = {'id': str(uuid4()), 'name': name, 'email': email, 'password_hash': f"oauth:{identity.get('sub', '')}", 'created_at': datetime.now(UTC).isoformat()}
            db.execute('INSERT INTO users VALUES (:id,:name,:email,:password_hash,:created_at)', user)
            profile = {'id': user['id'], 'name': user['name'], 'email': user['email'], 'targetRole': 'Software Engineer', 'targetCompanies': [], 'scores': {}, 'skills': [], 'projects': [], 'internships': []}
            db.execute('INSERT INTO profiles VALUES (?,?)', (user['id'], dump(profile)))
    target = f'{settings.frontend_url}/auth/google/callback?{urlencode({"token": issue_token(user["id"])})}'
    response = RedirectResponse(target, status_code=302)
    response.delete_cookie('placementos_oauth_state')
    response.delete_cookie('placementos_oauth_verifier')
    return response

@router.get('/me')
def me(user: dict = Depends(current_user)): return {'data':user,'status':200}

@router.delete('/me', status_code=204)
def delete_my_account(user: dict = Depends(current_user)):
    """Privacy deletion: remove all candidate-owned records before the account row."""
    with connection() as db:
        for table in ('password_reset_tokens', 'ai_usage', 'ai_quota_counters', 'question_exposures', 'email_outbox', 'plans', 'attempts', 'resumes', 'profiles'):
            db.execute(f'DELETE FROM {table} WHERE user_id=?', (user['id'],))
        db.execute('DELETE FROM users WHERE id=?', (user['id'],))
    return None

profile_router = APIRouter(prefix='/api/profile', tags=['candidate profile'])
@profile_router.get('')
def profile(user: dict = Depends(current_user)):
    with connection() as db: row = db.execute('SELECT payload FROM profiles WHERE user_id=?',(user['id'],)).fetchone()
    return {'data':load(row['payload']),'status':200}
@profile_router.put('')
def update_profile(payload: ProfileUpdate, user: dict = Depends(current_user)):
    with connection() as db:
        current = load(db.execute('SELECT payload FROM profiles WHERE user_id=?',(user['id'],)).fetchone()['payload']); current.update({key:value for key,value in payload.model_dump().items() if value is not None}); current['id']=user['id']; current['email']=user['email']; db.execute('UPDATE profiles SET payload=? WHERE user_id=?',(dump(current),user['id']))
        if payload.name: db.execute('UPDATE users SET name=? WHERE id=?',(payload.name.strip(),user['id']))
    return {'data':current,'status':200}
