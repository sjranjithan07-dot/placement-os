import base64
import hashlib
import hmac
import json
import secrets
import time
import jwt
from fastapi import HTTPException, status
from .config import settings

def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    derived = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1).hex()
    return f'{salt}:{derived}'

def verify_password(password: str, stored: str) -> bool:
    try:
        salt, _ = stored.split(':', 1)
        return hmac.compare_digest(hash_password(password, salt), stored)
    except Exception:
        return False

def issue_token(user_id: str) -> str:
    payload = base64.urlsafe_b64encode(json.dumps({'sub': user_id, 'exp': int(time.time()) + 604800}).encode()).decode().rstrip('=')
    signature = hmac.new(settings.secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f'{payload}.{signature}'

def decode_token_claims(token: str) -> dict:
    """Cryptographically verify and decode any session token (2-part HMAC or 3-part JWT).

    Raises ValueError if signature verification fails, token is expired, or malformed.
    """
    if not isinstance(token, str) or not token:
        raise ValueError('Invalid token format')

    parts = token.split('.')
    if len(parts) == 2:
        payload, signature = parts
        expected = hmac.new(settings.secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise ValueError('Invalid token signature')
        claims = json.loads(base64.urlsafe_b64decode(payload + '=' * (-len(payload) % 4)))
        if claims.get('exp', 0) < time.time():
            raise ValueError('Token expired')
        return claims

    elif len(parts) == 3:
        candidate_secrets = [settings.secret]
        supa_secret = getattr(settings, 'supabase_jwt_secret', None)
        if supa_secret and supa_secret not in candidate_secrets:
            candidate_secrets.append(supa_secret)

        verified_claims = None
        last_error = None

        for secret in candidate_secrets:
            try:
                verified_claims = jwt.decode(
                    token,
                    secret,
                    algorithms=['HS256', 'HS384', 'HS512'],
                    options={'verify_signature': True, 'verify_exp': True}
                )
                break
            except jwt.PyJWTError as exc:
                last_error = exc
                continue

        if verified_claims is None:
            supa_url = getattr(settings, 'supabase_url', None)
            if supa_url and isinstance(supa_url, str) and supa_url.startswith('http'):
                try:
                    jwks_url = f"{supa_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
                    jwk_client = jwt.PyJWKClient(jwks_url, cache_jwk_set=True, lifespan=3600)
                    signing_key = jwk_client.get_signing_key_from_jwt(token)
                    verified_claims = jwt.decode(
                        token,
                        signing_key.key,
                        algorithms=['RS256', 'ES256', 'HS256'],
                        options={'verify_signature': True, 'verify_exp': True}
                    )
                except Exception as exc:
                    last_error = exc

        if verified_claims is None:
            raise ValueError(f'Invalid JWT signature: {last_error}')

        return verified_claims

    else:
        raise ValueError('Invalid token format')


def decode_token(token: str) -> str:
    """Decode and cryptographically verify token, returning the subject (user ID)."""
    try:
        claims = decode_token_claims(token)
        sub = claims.get('sub')
        if not sub:
            raise ValueError('Token missing subject claim')
        return str(sub)
    except (ValueError, KeyError, json.JSONDecodeError, jwt.PyJWTError):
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
