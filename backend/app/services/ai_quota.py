"""Small database-backed daily guard for cloud AI requests."""
from datetime import UTC, datetime
from uuid import uuid4

from fastapi import HTTPException, status

from ..core.config import settings
from ..database import connection


def reserve_ai_request(user_id: str) -> None:
    """Reserve one cloud-AI request or return a clear, per-user quota error."""
    limit = settings.ai_daily_request_limit
    if limit < 1:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Cloud AI is temporarily disabled.')

    now = datetime.now(UTC)
    requested_on = now.date().isoformat()
    with connection() as db:
        override = db.execute('SELECT ai_daily_limit FROM admin_user_settings WHERE user_id=?', (user_id,)).fetchone()
        if override and override['ai_daily_limit'] is not None:
            limit = override['ai_daily_limit']
        counter = db.execute(
            '''INSERT INTO ai_quota_counters (user_id, requested_on, requests) VALUES (?,?,1)
               ON CONFLICT(user_id, requested_on) DO UPDATE SET requests=ai_quota_counters.requests + 1
               WHERE ai_quota_counters.requests < ?
               RETURNING requests''',
            (user_id, requested_on, limit),
        ).fetchone()
        if not counter:
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                f'Daily AI limit reached ({limit} requests). Please try again tomorrow.',
            )
        db.execute(
            'INSERT INTO ai_usage VALUES (?,?,?,?)',
            (str(uuid4()), user_id, requested_on, now.isoformat()),
        )
