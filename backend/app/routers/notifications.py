"""In-app view of the durable email outbox for the authenticated candidate."""
from fastapi import APIRouter, Depends

from ..database import connection
from .deps import current_user

router = APIRouter(prefix='/api/notifications', tags=['candidate notifications'])


@router.get('')
def list_notifications(user: dict = Depends(current_user)):
    with connection() as db:
        rows = db.execute('SELECT id, email_type, subject, body, scheduled_for, sent_at, status, created_at FROM email_outbox WHERE user_id=? ORDER BY scheduled_for DESC', (user['id'],)).fetchall()
    return {'data': [dict(row) for row in rows], 'status': 200}
