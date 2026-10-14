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

class SuggestionStatusUpdate(BaseModel):
    status: str = Field(pattern='^(PENDING|REVIEWED|PLANNED|IMPLEMENTED|REJECTED)$')
    admin_reply: str | None = Field(default=None, max_length=2000)

class CandidateDirectMessage(BaseModel):
    subject: str = Field(min_length=3, max_length=200)
    body: str = Field(min_length=5, max_length=5000)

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
    admin_emails = [e.lower() for e in (settings.admin_emails or [])]
    placeholders = ','.join('?' for _ in admin_emails) if admin_emails else "''"
    with connection() as db:
        if admin_emails:
            users = db.execute(f'SELECT COUNT(*) FROM users WHERE LOWER(email) NOT IN ({placeholders})', admin_emails).fetchone()[0]
        else:
            users = db.execute('SELECT COUNT(*) FROM users').fetchone()[0]
        if admin_emails:
            active_today = db.execute(
                f'''SELECT COUNT(DISTINCT user_id) FROM (
                    SELECT user_id FROM user_logins WHERE DATE(logged_in_at)=? AND LOWER(email) NOT IN ({placeholders})
                    UNION
                    SELECT a.user_id FROM ai_usage a JOIN users u ON u.id=a.user_id WHERE a.requested_on=? AND LOWER(u.email) NOT IN ({placeholders})
                )''',
                (today, *admin_emails, today, *admin_emails),
            ).fetchone()[0]
        else:
            active_today = db.execute(
                '''SELECT COUNT(DISTINCT user_id) FROM (
                    SELECT user_id FROM user_logins WHERE DATE(logged_in_at)=?
                    UNION
                    SELECT user_id FROM ai_usage WHERE requested_on=?
                )''',
                (today, today),
            ).fetchone()[0]
        ai_requests = db.execute('SELECT COUNT(*) FROM ai_usage WHERE requested_on=?', (today,)).fetchone()[0]
        submissions = db.execute('SELECT COUNT(*) FROM submissions').fetchone()[0]
        violations = db.execute('SELECT COUNT(*) FROM test_violations').fetchone()[0]
        suspended = db.execute('SELECT COUNT(*) FROM admin_user_settings WHERE suspended=1').fetchone()[0]
        reports = db.execute('SELECT COUNT(*) FROM historical_reports').fetchone()[0]
        attempts_total = db.execute('SELECT COUNT(*) FROM attempts').fetchone()[0]
        active_recovery = db.execute('SELECT COUNT(*) FROM plans').fetchone()[0]
        suggestions = db.execute('SELECT COUNT(*) FROM suggestions').fetchone()[0]
        pending_suggestions = db.execute("SELECT COUNT(*) FROM suggestions WHERE status='PENDING'").fetchone()[0]
    return {
        'data': {
            'users': users,
            'active_today': active_today,
            'ai_requests_today': ai_requests,
            'submissions': submissions,
            'violations': violations,
            'suspended': suspended,
            'evidence_reports': reports,
            'companies': len(all_companies()),
            'attempts_total': attempts_total,
            'active_recovery': active_recovery,
            'suggestions': suggestions,
            'pending_suggestions': pending_suggestions,
        },
        'status': 200,
    }

@router.get('/users')
def list_users(query: str = Query(default='', max_length=100), _: dict = Depends(require_admin)):
    like = f'%{query.strip()}%'
    admin_emails = [e.lower() for e in (settings.admin_emails or [])]
    placeholders = ','.join('?' for _ in admin_emails) if admin_emails else "''"
    with connection() as db:
        if admin_emails:
            filter_admin_sql = f"AND LOWER(u.email) NOT IN ({placeholders})"
            params = [like, like, *admin_emails]
        else:
            filter_admin_sql = ""
            params = [like, like]

        rows = db.execute(
            f'''SELECT u.id, u.name, u.email, u.created_at, u.last_login_at, COALESCE(s.suspended, 0) AS suspended,
                      s.ai_daily_limit, p.payload AS profile_payload,
                      COUNT(DISTINCT a.id) AS ai_requests,
                      COUNT(DISTINCT sub.id) AS submissions,
                      COUNT(DISTINCT att.id) AS attempts_count,
                      COUNT(DISTINCT CASE WHEN att.outcome IN ('PASS', 'EXCELLENT') THEN att.id END) AS passed_count,
                      COUNT(DISTINCT CASE WHEN att.outcome IN ('FAIL', 'PARTIAL') THEN att.id END) AS failed_count,
                      COUNT(DISTINCT pl.id) AS plans_count,
                      COUNT(DISTINCT sug.id) AS suggestions_count,
                      COUNT(DISTINCT log.id) AS login_count
               FROM users u
               LEFT JOIN profiles p ON p.user_id=u.id
               LEFT JOIN admin_user_settings s ON s.user_id=u.id
               LEFT JOIN ai_usage a ON a.user_id=u.id
               LEFT JOIN submissions sub ON sub.user_id=u.id
               LEFT JOIN attempts att ON att.user_id=u.id
               LEFT JOIN plans pl ON pl.user_id=u.id
               LEFT JOIN suggestions sug ON sug.user_id=u.id
               LEFT JOIN user_logins log ON log.user_id=u.id
               WHERE (u.name LIKE ? OR u.email LIKE ?) {filter_admin_sql}
               GROUP BY u.id, u.name, u.email, u.created_at, u.last_login_at, s.suspended, s.ai_daily_limit, p.payload
               ORDER BY COALESCE(u.last_login_at, u.created_at) DESC LIMIT 200''',
            params,
        ).fetchall()

        results = []
        for r in rows:
            item = dict(r)
            raw_p = item.pop('profile_payload', None)
            pdata = {}
            if raw_p:
                try:
                    pdata = json.loads(raw_p)
                except Exception:
                    pdata = {}
            item['target_role'] = pdata.get('targetRole', 'Software Engineer')
            item['target_companies'] = pdata.get('targetCompanies', [])
            item['target_tier'] = pdata.get('targetTier', 'Tier-1')
            item['college'] = pdata.get('college', '')
            item['degree'] = pdata.get('degree', '')
            item['branch'] = pdata.get('branch', '')
            item['cgpa'] = pdata.get('cgpa', '')
            item['readiness_score'] = pdata.get('scores', {}).get('readiness', 0)
            item['skills'] = pdata.get('skills', [])
            results.append(item)
    return {'data': results, 'status': 200}

@router.get('/users/{user_id}/detail')
def user_detail(user_id: str, _: dict = Depends(require_admin)):
    with connection() as db:
        user_row = db.execute('SELECT id, name, email, created_at, last_login_at FROM users WHERE id=? OR email=?', (user_id, user_id)).fetchone()
        if not user_row:
            raise HTTPException(404, 'Candidate not found.')
        uid = user_row['id']
        settings_row = db.execute('SELECT ai_daily_limit, suspended, updated_at FROM admin_user_settings WHERE user_id=?', (uid,)).fetchone()
        profile_row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (uid,)).fetchone()
        attempts_rows = db.execute('SELECT * FROM attempts WHERE user_id=? ORDER BY created_at DESC', (uid,)).fetchall()
        plans_rows = db.execute('SELECT * FROM plans WHERE user_id=? ORDER BY created_at DESC', (uid,)).fetchall()
        outbox_rows = db.execute('SELECT * FROM email_outbox WHERE user_id=? ORDER BY created_at DESC', (uid,)).fetchall()
        suggestions_rows = db.execute('SELECT * FROM suggestions WHERE user_id=? ORDER BY created_at DESC', (uid,)).fetchall()
        submissions_rows = db.execute('SELECT s.*, p.title AS problem_title FROM submissions s LEFT JOIN problems p ON p.id=s.problem_id WHERE s.user_id=? ORDER BY s.submitted_at DESC', (uid,)).fetchall()
        logins_rows = db.execute('SELECT logged_in_at FROM user_logins WHERE user_id=? ORDER BY logged_in_at DESC LIMIT 10', (uid,)).fetchall()

    profile = json.loads(profile_row['payload']) if profile_row and profile_row['payload'] else {}
    attempts = []
    for a in attempts_rows:
        ad = dict(a)
        try:
            ad['breakdown'] = json.loads(ad['breakdown'])
        except Exception:
            pass
        attempts.append(ad)

    plans = []
    for p in plans_rows:
        pd = dict(p)
        try:
            pd['payload'] = json.loads(pd['payload'])
        except Exception:
            pass
        plans.append(pd)

    return {
        'data': {
            'user': dict(user_row),
            'settings': dict(settings_row) if settings_row else {'ai_daily_limit': None, 'suspended': 0},
            'profile': profile,
            'attempts': attempts,
            'recovery_plans': plans,
            'emails': [dict(r) for r in outbox_rows],
            'suggestions': [dict(r) for r in suggestions_rows],
            'submissions': [dict(r) for r in submissions_rows],
            'recent_logins': [r['logged_in_at'] for r in logins_rows],
        },
        'status': 200,
    }

@router.post('/users/{user_id}/message')
def send_user_message(user_id: str, payload: CandidateDirectMessage, _: dict = Depends(require_admin)):
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        user_row = db.execute('SELECT id, email, name FROM users WHERE id=? OR email=?', (user_id, user_id)).fetchone()
        if not user_row:
            raise HTTPException(404, 'Candidate not found.')
        uid = user_row['id']
        msg_id = str(uuid4())
        full_body = (
            f"{payload.body.strip()}\n\n"
            f"—\n"
            f"From Platform Administrator: s.j.ranjithan.07@gmail.com\n"
            f"PlacementOS Team"
        )
        db.execute(
            '''INSERT INTO email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)''',
            (msg_id, uid, 'ADMIN_MESSAGE', payload.subject.strip(), full_body, now, None, 'PENDING', now)
        )
    try:
        from ..services.email_outbox import deliver_due
        deliver_due()
    except Exception:
        pass
    return {'data': {'message': f'Message delivered from s.j.ranjithan.07@gmail.com to candidate {user_row["email"]}.', 'id': msg_id}, 'status': 200}

@router.get('/suggestions')
def list_suggestions(status: str = Query(default='', max_length=50), _: dict = Depends(require_admin)):
    with connection() as db:
        base_query = '''SELECT s.*, u.name AS user_name, u.email AS user_email, u.last_login_at, p.payload AS profile_payload
                        FROM suggestions s
                        JOIN users u ON u.id = s.user_id
                        LEFT JOIN profiles p ON p.user_id = u.id'''
        if status:
            rows = db.execute(f'{base_query} WHERE s.status = ? ORDER BY s.created_at DESC LIMIT 200', (status,)).fetchall()
        else:
            rows = db.execute(f'{base_query} ORDER BY s.created_at DESC LIMIT 200').fetchall()

    results = []
    for r in rows:
        d = dict(r)
        payload_raw = d.pop('profile_payload', None)
        profile_data = {}
        if payload_raw:
            try:
                profile_data = load(payload_raw) if isinstance(payload_raw, str) else payload_raw
            except Exception:
                pass
        d['target_role'] = profile_data.get('targetRole', 'Software Engineer')
        d['target_tier'] = profile_data.get('targetTier', 'Tier-1')
        d['college'] = profile_data.get('college', '')
        d['readiness_score'] = profile_data.get('scores', {}).get('readiness', 0)
        results.append(d)
    return {'data': results, 'status': 200}

@router.patch('/suggestions/{suggestion_id}')
def update_suggestion(suggestion_id: str, payload: SuggestionStatusUpdate, _: dict = Depends(require_admin)):
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        sug = db.execute('SELECT s.*, u.name AS user_name FROM suggestions s JOIN users u ON u.id=s.user_id WHERE s.id=?', (suggestion_id,)).fetchone()
        if not sug:
            raise HTTPException(404, 'Suggestion not found.')
        db.execute(
            'UPDATE suggestions SET status=?, admin_reply=?, updated_at=? WHERE id=?',
            (payload.status, payload.admin_reply, now, suggestion_id),
        )
        if payload.admin_reply:
            from ..services.email_outbox import queue_email, deliver_due
            queue_email(
                sug['user_id'],
                'ADMIN_MESSAGE',
                f"Admin Response: {sug['title'][:50]}",
                f"Hi {sug.get('user_name', 'Candidate')},\n\n"
                f"Regarding your submission '{sug['title']}':\n\n"
                f"{payload.admin_reply}\n\n"
                f"Status: {payload.status}\n\n"
                f"—\n"
                f"From Platform Administrator: s.j.ranjithan.07@gmail.com\n"
                f"PlacementOS Team",
                now,
            )
            deliver_due()
    return {'data': {'id': suggestion_id, 'status': payload.status, 'admin_reply': payload.admin_reply, 'updated_at': now}, 'status': 200}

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
