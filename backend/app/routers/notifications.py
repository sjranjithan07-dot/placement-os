"""In-app view of messages and notifications for the authenticated candidate."""
from datetime import UTC, datetime
from fastapi import APIRouter, Depends, HTTPException

from ..core.config import settings
from ..database import connection
from .deps import current_user, authenticated_caller_or_service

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
    admin_sender = settings.admin_emails[0] if settings.admin_emails else settings.email_from
    for r in rows:
        d = dict(r)
        is_read = bool(d.get('read_at'))
        if not is_read:
            unread_count += 1
        d['is_read'] = is_read
        d['sender'] = f'Platform Admin ({admin_sender})' if d.get('email_type') == 'ADMIN_MESSAGE' else 'PlacementOS System'
        d['sender_email'] = admin_sender if d.get('email_type') == 'ADMIN_MESSAGE' else settings.email_from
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


@router.post('/dispatch-due')
def dispatch_due_notifications(force_all: bool = False, user: dict = Depends(current_user)):
    """Triggers delivery of due scheduled emails (e.g. Day 7 retest reminder 'Exam Tomorrow')."""
    from ..services.email_outbox import deliver_due
    result = deliver_due(force_all=force_all)
    return {'data': result, 'status': 200}


from pydantic import BaseModel, Field
from typing import Optional

class TaskCompletionEmailIn(BaseModel):
    userId: Optional[str] = None
    userName: Optional[str] = "Candidate"
    userEmail: str
    targetCompany: str
    targetRole: Optional[str] = "Software Engineer"
    assessmentTitle: str
    score: float
    previousBestScore: Optional[float] = None
    status: Optional[str] = "COMPLETED"


@router.post('/task-completion-email')
def handle_task_completion_email(
    payload: TaskCompletionEmailIn,
    caller: dict = Depends(authenticated_caller_or_service)
):
    """Deliver assessment result email notification to candidate via SMTP and record in outbox."""
    if caller.get('role') not in ('internal_service', 'admin'):
        user_email = caller.get('email', '').strip().lower()
        if payload.userEmail and payload.userEmail.strip().lower() != user_email:
            raise HTTPException(403, 'Cannot dispatch notification emails for other candidate accounts')
    from ..services.welcome_email import send_assessment_completion_email
    target_uid = caller.get('id') if caller.get('role') != 'internal_service' else (payload.userId or "candidate_user")
    target_name = payload.userName or caller.get('name', 'Candidate')
    target_email = caller.get('email') if caller.get('role') != 'internal_service' else payload.userEmail
    res = send_assessment_completion_email(
        user_id=target_uid,
        user_name=target_name,
        user_email=target_email,
        target_company=payload.targetCompany,
        target_role=payload.targetRole or "Software Engineer",
        assessment_title=payload.assessmentTitle,
        score=payload.score,
        previous_best=payload.previousBestScore
    )
    return {'data': res, 'status': 200, 'message': 'Assessment scorecard email dispatched.'}

