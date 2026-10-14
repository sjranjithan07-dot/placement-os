"""Student Suggestion Box API: Allows candidates to submit feedback, features, and content requests."""
from datetime import UTC, datetime
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import connection
from ..services.email_outbox import queue_email
from .deps import current_user

router = APIRouter(prefix='/api/suggestions', tags=['suggestions'])

class SuggestionCreate(BaseModel):
    category: str = Field(default='feature', min_length=2, max_length=50)
    title: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=5, max_length=4000)
    target_company: str | None = Field(default=None, max_length=100)

@router.post('', status_code=201)
def submit_suggestion(payload: SuggestionCreate, user: dict = Depends(current_user)):
    now = datetime.now(UTC).isoformat()
    record = {
        'id': str(uuid4()),
        'user_id': user['id'],
        'category': payload.category.strip(),
        'title': payload.title.strip(),
        'message': payload.message.strip(),
        'target_company': payload.target_company.strip() if payload.target_company else None,
        'status': 'PENDING',
        'admin_reply': None,
        'created_at': now,
        'updated_at': now,
    }
    with connection() as db:
        db.execute(
            '''INSERT INTO suggestions (id, user_id, category, title, message, target_company, status, admin_reply, created_at, updated_at)
               VALUES (:id, :user_id, :category, :title, :message, :target_company, :status, :admin_reply, :created_at, :updated_at)''',
            record,
        )

    # Queue an in-app receipt notification for the student
    queue_email(
        user['id'],
        'SUGGESTION_RECEIVED',
        f"Suggestion Received: {payload.title[:60]}",
        f"Hi {user.get('name', 'Candidate')},\n\n"
        f"We have received your suggestion: '{payload.title}'.\n\n"
        f"Category: {payload.category}\n"
        f"Notes: {payload.message}\n\n"
        f"Our team reviews all candidate feedback to prioritize new company blueprints, test modules, and platform improvements.\n\n"
        f"Thank you for helping us make PlacementOS better!\n"
        f"- PlacementOS Admin Team",
        now,
    )

    return {'data': record, 'status': 201}

@router.get('/my')
def my_suggestions(user: dict = Depends(current_user)):
    with connection() as db:
        rows = db.execute(
            'SELECT * FROM suggestions WHERE user_id=? ORDER BY created_at DESC',
            (user['id'],),
        ).fetchall()
    return {'data': [dict(row) for row in rows], 'status': 200}
