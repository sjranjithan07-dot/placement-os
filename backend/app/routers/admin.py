"""Human-reviewed historical evidence administration; no AI writes company policy."""
from datetime import UTC, datetime
from uuid import uuid4
import json
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field, HttpUrl

from ..core.config import settings
from ..database import connection
from ..services.company_intelligence import all_companies, company
from .deps import current_user

router = APIRouter(prefix='/api/admin', tags=['admin evidence management'])

class HistoricalReportCreate(BaseModel):
    company_id: str
    role_id: str
    year: int = Field(ge=2015, le=2100)
    round_name: str = Field(min_length=2, max_length=100)
    topic: str = Field(min_length=2, max_length=100)
    subtopic: str = Field(min_length=1, max_length=100)
    question_type: str = Field(min_length=2, max_length=100)
    difficulty: str = Field(min_length=2, max_length=30)
    candidate_experience: str = Field(default='', max_length=4000)
    source: HttpUrl
    source_type: str = Field(pattern='^(official|candidate_reported|public_resource)$')
    evidence_count: int = Field(ge=0, le=100000)
    confidence_score: float = Field(ge=0, le=1)
    last_verified: datetime
    notes: str = Field(default='', max_length=2000)

class CandidateSettingsUpdate(BaseModel):
    ai_daily_limit: int | None = Field(default=None, ge=0, le=1000)
    suspended: bool | None = None

class AdminQuestionCreate(BaseModel):
    company_id: str
    role_id: str
    round_id: str
    topic: str = Field(min_length=2, max_length=100)
    difficulty: str = Field(pattern='^(easy|medium|hard)$')
    prompt: str = Field(min_length=10, max_length=4000)
    options: list[str] = Field(min_length=2, max_length=6)
    answer_index: int = Field(ge=0, le=5)

def require_admin(user: dict = Depends(current_user)) -> dict:
    if not settings.admin_emails or user['email'].lower() not in settings.admin_emails:
        raise HTTPException(403, 'Admin access is required. Add this email to ADMIN_EMAILS in backend/.env.')
    return user

@router.get('/overview')
def overview(_: dict = Depends(require_admin)):
    today = datetime.now(UTC).date().isoformat()
    with connection() as db:
        users = db.execute('SELECT COUNT(*) FROM users').fetchone()[0]
        active_today = db.execute("SELECT COUNT(DISTINCT user_id) FROM ai_usage WHERE requested_on=?", (today,)).fetchone()[0]
        ai_requests = db.execute('SELECT COUNT(*) FROM ai_usage WHERE requested_on=?', (today,)).fetchone()[0]
        submissions = db.execute('SELECT COUNT(*) FROM submissions').fetchone()[0]
        violations = db.execute('SELECT COUNT(*) FROM test_violations').fetchone()[0]
        suspended = db.execute('SELECT COUNT(*) FROM admin_user_settings WHERE suspended=1').fetchone()[0]
        reports = db.execute('SELECT COUNT(*) FROM historical_reports').fetchone()[0]
    return {'data': {'users': users, 'active_today': active_today, 'ai_requests_today': ai_requests, 'submissions': submissions, 'violations': violations, 'suspended': suspended, 'evidence_reports': reports, 'companies': len(all_companies())}, 'status': 200}

@router.get('/users')
def list_users(query: str = Query(default='', max_length=100), _: dict = Depends(require_admin)):
    like = f'%{query.strip()}%'
    with connection() as db:
        rows = db.execute(
            '''SELECT u.id, u.name, u.email, u.created_at, COALESCE(s.suspended, 0) AS suspended,
                      s.ai_daily_limit, COUNT(DISTINCT a.id) AS ai_requests,
                      COUNT(DISTINCT sub.id) AS submissions
               FROM users u
               LEFT JOIN admin_user_settings s ON s.user_id=u.id
               LEFT JOIN ai_usage a ON a.user_id=u.id
               LEFT JOIN submissions sub ON sub.user_id=u.id
               WHERE u.name LIKE ? OR u.email LIKE ?
               GROUP BY u.id, u.name, u.email, u.created_at, s.suspended, s.ai_daily_limit
               ORDER BY u.created_at DESC LIMIT 200''',
            (like, like),
        ).fetchall()
    return {'data': [dict(row) for row in rows], 'status': 200}

@router.patch('/users/{user_id}')
def update_user_settings(user_id: str, payload: CandidateSettingsUpdate, _: dict = Depends(require_admin)):
    values = payload.model_dump(exclude_unset=True)
    if not values:
        raise HTTPException(422, 'Provide at least one setting to update.')
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        if not db.execute('SELECT 1 FROM users WHERE id=?', (user_id,)).fetchone():
            raise HTTPException(404, 'Candidate not found.')
        current = db.execute('SELECT ai_daily_limit, suspended FROM admin_user_settings WHERE user_id=?', (user_id,)).fetchone()
        quota = values.get('ai_daily_limit', current['ai_daily_limit'] if current else None)
        suspended = int(values.get('suspended', bool(current['suspended']) if current else False))
        db.execute(
            '''INSERT INTO admin_user_settings (user_id, ai_daily_limit, suspended, updated_at) VALUES (?,?,?,?)
               ON CONFLICT(user_id) DO UPDATE SET ai_daily_limit=excluded.ai_daily_limit, suspended=excluded.suspended, updated_at=excluded.updated_at''',
            (user_id, quota, suspended, now),
        )
    return {'data': {'user_id': user_id, 'ai_daily_limit': quota, 'suspended': bool(suspended), 'updated_at': now}, 'status': 200}

@router.get('/companies')
def company_catalog(_: dict = Depends(require_admin)):
    return {'data': all_companies(), 'status': 200}

@router.get('/questions')
def list_questions(_: dict = Depends(require_admin)):
    with connection() as db:
        rows = db.execute('SELECT id, company_id, role_id, round_id, kind, topic, difficulty, payload, active, created_at FROM admin_questions ORDER BY created_at DESC LIMIT 200').fetchall()
    return {'data': [dict(row) for row in rows], 'status': 200}

@router.post('/questions', status_code=201)
def create_question(payload: AdminQuestionCreate, user: dict = Depends(require_admin)):
    blueprint = company(payload.company_id)
    if not blueprint or not any(role['id'] == payload.role_id for role in blueprint['roles']):
        raise HTTPException(422, 'Company or role does not exist in the configured blueprint.')
    round_ = next((item for item in blueprint['rounds'] if item['id'] == payload.round_id), None)
    if not round_ or round_['type'] == 'coding':
        raise HTTPException(422, 'The admin question bank currently accepts reviewed multiple-choice questions for non-coding rounds.')
    if payload.answer_index >= len(payload.options):
        raise HTTPException(422, 'answer_index must point to an included option.')
    record = {'id': str(uuid4()), 'company_id': payload.company_id, 'role_id': payload.role_id, 'round_id': payload.round_id, 'kind': 'aptitude', 'topic': payload.topic, 'difficulty': payload.difficulty, 'payload': {'prompt': payload.prompt, 'options': payload.options, '_answer_index': payload.answer_index}, 'active': 1, 'created_by': user['id'], 'created_at': datetime.now(UTC).isoformat()}
    with connection() as db:
        db.execute('INSERT INTO admin_questions VALUES (:id,:company_id,:role_id,:round_id,:kind,:topic,:difficulty,:payload,:active,:created_by,:created_at)', {**record, 'payload': json.dumps(record['payload'])})
    return {'data': record, 'status': 201}

@router.patch('/questions/{question_id}')
def update_question(question_id: str, active: bool, _: dict = Depends(require_admin)):
    with connection() as db:
        if not db.execute('SELECT 1 FROM admin_questions WHERE id=?', (question_id,)).fetchone():
            raise HTTPException(404, 'Question not found.')
        db.execute('UPDATE admin_questions SET active=? WHERE id=?', (int(active), question_id))
    return {'data': {'id': question_id, 'active': active}, 'status': 200}

@router.get('/historical-reports')
def list_reports(_: dict = Depends(require_admin)):
    with connection() as db:
        rows = db.execute('SELECT * FROM historical_reports ORDER BY last_verified DESC, created_at DESC').fetchall()
    return {'data': [dict(row) for row in rows], 'status': 200}

@router.post('/historical-reports', status_code=201)
def create_report(payload: HistoricalReportCreate, user: dict = Depends(require_admin)):
    blueprint = company(payload.company_id)
    if not blueprint or not any(role['id'] == payload.role_id for role in blueprint['roles']):
        raise HTTPException(422, 'Company or role does not exist in the configured blueprint.')
    record = {'id': str(uuid4()), **payload.model_dump(), 'source': str(payload.source), 'last_verified': payload.last_verified.isoformat(), 'created_by': user['id'], 'created_at': datetime.now(UTC).isoformat()}
    with connection() as db:
        db.execute('''INSERT INTO historical_reports VALUES (:id,:company_id,:role_id,:year,:round_name,:topic,:subtopic,:question_type,:difficulty,:candidate_experience,:source,:source_type,:evidence_count,:confidence_score,:last_verified,:notes,:created_by,:created_at)''', record)
    return {'data': record, 'status': 201}

@router.delete('/historical-reports/{report_id}', status_code=204)
def delete_report(report_id: str, _: dict = Depends(require_admin)):
    with connection() as db:
        if not db.execute('SELECT 1 FROM historical_reports WHERE id=?', (report_id,)).fetchone():
            raise HTTPException(404, 'Evidence report not found.')
        db.execute('DELETE FROM historical_reports WHERE id=?', (report_id,))
    return None
