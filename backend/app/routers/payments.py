from fastapi import APIRouter, Depends
from datetime import datetime, timedelta, UTC
import uuid
from ..database import connection, dump, load
from ..schemas import VerifyPaymentIn
from .deps import current_user

payments_router = APIRouter(prefix='/api/payments', tags=['payments'])

PLAN_DURATION_DAYS = 90  # 3 months

@payments_router.post('/verify')
def verify_payment(payload: VerifyPaymentIn, user: dict = Depends(current_user)):
    with connection() as db:
        payment_id = str(uuid.uuid4())
        now = datetime.now(UTC)
        created_at = now.isoformat()
        expires_at = (now + timedelta(days=PLAN_DURATION_DAYS)).isoformat()

        # Insert payment record with expiry
        db.execute(
            'INSERT INTO payments (id, user_id, amount, status, plan_name, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            (payment_id, user['id'], payload.amount, payload.status, 'pro', created_at, expires_at)
        )

        # Upgrade user profile to pro with expiry date
        if payload.status == 'success':
            row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
            if row:
                current_payload = load(row['payload'])
                current_payload['plan'] = 'pro'
                current_payload['planExpiresAt'] = expires_at
                db.execute(
                    'UPDATE profiles SET payload=? WHERE user_id=?',
                    (dump(current_payload), user['id'])
                )

    return {
        'data': {
            'payment_id': payment_id,
            'status': payload.status,
            'plan': 'pro',
            'amount': payload.amount,
            'created_at': created_at,
            'expires_at': expires_at,
            'valid_days': PLAN_DURATION_DAYS,
        },
        'status': 200
    }


@payments_router.get('/status')
def payment_status(user: dict = Depends(current_user)):
    """Check if the user's Pro plan is still active or expired."""
    with connection() as db:
        row = db.execute(
            'SELECT * FROM payments WHERE user_id=? AND status=? ORDER BY created_at DESC LIMIT 1',
            (user['id'], 'success')
        ).fetchone()

        if not row:
            return {'data': {'plan': 'free', 'active': False}, 'status': 200}

        expires_at = datetime.fromisoformat(row['expires_at'])
        now = datetime.now(UTC)
        is_active = now < expires_at
        days_left = max(0, (expires_at - now).days)

        # Auto-downgrade if expired
        if not is_active:
            profile_row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
            if profile_row:
                profile = load(profile_row['payload'])
                if profile.get('plan') == 'pro':
                    profile['plan'] = 'free'
                    profile.pop('planExpiresAt', None)
                    db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(profile), user['id']))

        return {
            'data': {
                'plan': 'pro' if is_active else 'free',
                'active': is_active,
                'expires_at': row['expires_at'],
                'days_left': days_left,
                'payment_id': row['id'],
                'amount': row['amount'],
                'created_at': row['created_at'],
            },
            'status': 200
        }


@payments_router.get('/history')
def payment_history(user: dict = Depends(current_user)):
    """Get all past payment transactions for the user."""
    with connection() as db:
        rows = db.execute(
            'SELECT * FROM payments WHERE user_id=? ORDER BY created_at DESC',
            (user['id'],)
        ).fetchall()

    return {
        'data': [
            {
                'payment_id': r['id'],
                'amount': r['amount'],
                'status': r['status'],
                'plan_name': r['plan_name'],
                'created_at': r['created_at'],
                'expires_at': r['expires_at'],
            }
            for r in rows
        ],
        'status': 200
    }
