import base64
import hashlib
import hmac
import json
import secrets
import time
from fastapi import HTTPException, status
from .config import settings

def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    derived = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1).hex()
    return f'{salt}:{derived}'

def verify_password(password: str, stored: str) -> bool:
    salt, expected = stored.split(':', 1)
    return hmac.compare_digest(hash_password(password, salt), stored)

def issue_token(user_id: str) -> str:
    payload = base64.urlsafe_b64encode(json.dumps({'sub': user_id, 'exp': int(time.time()) + 604800}).encode()).decode().rstrip('=')
    signature = hmac.new(settings.secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f'{payload}.{signature}'

def decode_token(token: str) -> str:
    try:
        payload, signature = token.rsplit('.', 1)
        expected = hmac.new(settings.secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected): raise ValueError('invalid signature')
        claims = json.loads(base64.urlsafe_b64decode(payload + '=' * (-len(payload) % 4)))
        if claims['exp'] < time.time(): raise ValueError('expired')
        return claims['sub']
    except (ValueError, KeyError, json.JSONDecodeError):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, 'Invalid or expired session')

def issue_oauth_state(payload_input: dict | str) -> str:
    if isinstance(payload_input, str):
        payload_data = {'nonce': payload_input}
    else:
        payload_data = dict(payload_input)
    payload_data.setdefault('exp', int(time.time()) + 600)
    payload = base64.urlsafe_b64encode(json.dumps(payload_data).encode()).decode().rstrip('=')
    signature = hmac.new(settings.secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f'{payload}.{signature}'

def verify_oauth_state(state: str) -> dict:
    try:
        payload, signature = state.rsplit('.', 1)
        expected = hmac.new(settings.secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected): raise ValueError('invalid signature')
        claims = json.loads(base64.urlsafe_b64decode(payload + '=' * (-len(payload) % 4)))
        if claims.get('exp', 0) < time.time(): raise ValueError('expired')
        return claims
    except (ValueError, KeyError, json.JSONDecodeError):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, 'Invalid or expired Google sign-in state')

def pkce_challenge(verifier: str) -> str:
    digest = hashlib.sha256(verifier.encode()).digest()
    return base64.urlsafe_b64encode(digest).decode().rstrip('=')
