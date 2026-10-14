"""In-app view of messages and notifications for the authenticated candidate."""
from datetime import UTC, datetime
from fastapi import APIRouter, Depends, HTTPException

from ..database import connection
from .deps import current_user

router = APIRouter(prefix='/api/notifications', tags=['candidate notifications'])


@router.get('')
def list_notifications(user: dict = Depends(current_user)):
    with connection() as db:
        rows = db.execute(
            '''SELECT id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at
               FROM email_outbox
               WHERE user_id = ?
               ORDER BY created_at DESC LIMIT 100''',
            (user['id'],),
        ).fetchall()

    items = []
    unread_count = 0
    for r in rows:
        d = dict(r)
        is_read = bool(d.get('read_at'))
        if not is_read:
            unread_count += 1
        d['is_read'] = is_read
        d['sender'] = 'Platform Admin (s.j.ranjithan.07@gmail.com)' if d.get('email_type') == 'ADMIN_MESSAGE' else 'PlacementOS System'
        d['sender_email'] = 's.j.ranjithan.07@gmail.com'
        items.append(d)

    return {'data': items, 'unread_count': unread_count, 'status': 200}


@router.patch('/{notification_id}/read')
def mark_notification_read(notification_id: str, user: dict = Depends(current_user)):
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        res = db.execute(
            'UPDATE email_outbox SET read_at = ? WHERE id = ? AND user_id = ?',
            (now, notification_id, user['id']),
        )
        if res.rowcount == 0:
            raise HTTPException(404, 'Notification not found.')
    return {'data': {'id': notification_id, 'is_read': True, 'read_at': now}, 'status': 200}


@router.post('/mark-all-read')
def mark_all_read(user: dict = Depends(current_user)):
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        db.execute(
            'UPDATE email_outbox SET read_at = ? WHERE user_id = ? AND read_at IS NULL',
            (now, user['id']),
        )
    return {'data': {'marked_all_read': True, 'read_at': now}, 'status': 200}
