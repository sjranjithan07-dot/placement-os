from datetime import UTC, datetime, timedelta
from uuid import uuid4
from ..database import connection, dump, load
from .company_intelligence import company
from .email_outbox import queue_email

def classify(score: float, thresholds: dict) -> str:
    if score >= thresholds['excellent']: return 'EXCELLENT'
    if score >= thresholds['pass']: return 'PASS'
    if score >= thresholds['partial']: return 'PARTIAL'
    return 'FAIL'

def performance_band(score: float) -> str:
    if score >= 90: return 'EXCELLENT'
    if score >= 80: return 'VERY_GOOD'
    if score >= 70: return 'GOOD'
    if score >= 60: return 'AVERAGE'
    return 'NEEDS_IMPROVEMENT'

def _latest_plan(user_id: str, company_id: str, round_id: str) -> dict | None:
    with connection() as db:
        row = db.execute('SELECT payload FROM plans WHERE user_id=? AND company_id=? AND failed_round_id=? ORDER BY created_at DESC', (user_id, company_id, round_id)).fetchone()
    return load(row['payload']) if row else None

def current_journey(user_id: str, company_id: str, role_id: str) -> dict:
    blueprint = company(company_id)
    if not blueprint: raise ValueError('Unknown company')
    with connection() as db:
        rows = db.execute('SELECT * FROM attempts WHERE user_id=? AND company_id=? AND role_id=? ORDER BY created_at DESC', (user_id, company_id, role_id)).fetchall()
        resume_uploaded = bool(db.execute('SELECT 1 FROM resumes WHERE user_id=?', (user_id,)).fetchone())
    latest = {}
    for row in rows: latest.setdefault(row['round_id'], dict(row))
    previous_passed = True; journey_rounds = []
    for round_ in sorted(blueprint['rounds'], key=lambda item: item['order']):
        attempted = latest.get(round_['id']); outcome = attempted['outcome'] if attempted else None
        unlocked = previous_passed
        status = outcome or ('UNLOCKED' if unlocked else 'LOCKED')
        if round_['order'] == 1 and not resume_uploaded and not outcome:
            status = 'RESUME_REQUIRED'
        journey_rounds.append({**round_, 'status': status, 'latest_attempt': ({k: attempted[k] for k in ('id','score','outcome','created_at')} if attempted else None)})
        previous_passed = previous_passed and outcome in ('PASS', 'EXCELLENT')
    return {'company': {'id': blueprint['id'], 'name': blueprint['name']}, 'role_id': role_id, 'resume_uploaded': resume_uploaded, 'rounds': journey_rounds, 'next_action': next((item for item in journey_rounds if item['status'] == 'UNLOCKED'), None)}

def submit(user_id: str, payload: dict) -> dict:
    blueprint = company(payload['company_id'])
    if not blueprint: raise ValueError('Unknown company')
    round_ = next((item for item in blueprint['rounds'] if item['id'] == payload['round_id'] or item.get('canonical_id') == payload['round_id'] or f"round-{item.get('order')}" == str(payload['round_id'])), None)
    if not round_: raise ValueError('Unknown round')
    journey = current_journey(user_id, payload['company_id'], payload['role_id'])
    current = next(item for item in journey['rounds'] if item['id'] == round_['id'])
    if current['status'] == 'RESUME_REQUIRED': raise PermissionError('Upload a resume before starting the first company round.')
    if current['status'] == 'LOCKED': raise PermissionError('This round is locked until the previous required round is passed.')
    if current['status'] in ('FAIL', 'PARTIAL'):
        plan = _latest_plan(user_id, payload['company_id'], round_['id'])
        if plan and not plan.get('early_retake_unlocked'):
            completed_days = sum(1 for day in plan.get('days', []) if day.get('completed'))
            # Allow retake if all days completed, OR at least 3 days completed, OR retake_due date reached
            if not all(day.get('completed') for day in plan['days']) and completed_days < 3 and datetime.now(UTC).date().isoformat() < plan['retake_due']:
                raise PermissionError(f"Complete at least 3 roadmap practice days or request a fast-track retake. Scheduled retake: {plan['retake_due']}.")
    outcome = classify(payload['score'], round_['thresholds'])
    with connection() as db:
        attempt_no = db.execute('SELECT COUNT(*) FROM attempts WHERE user_id=? AND company_id=? AND role_id=? AND round_id=?', (user_id,payload['company_id'],payload['role_id'],payload['round_id'])).fetchone()[0] + 1
        breakdown_data = {
            'topic_scores': payload.get('topic_scores', {}),
            'topic_details': payload.get('topic_details', []),
            'evaluation_method': payload.get('evaluation_method', 'deterministic_rubric'),
            'time_seconds': payload.get('time_seconds', 0),
            'performance_band': performance_band(payload['score'])
        }
        record = {
            'id': str(uuid4()),
            'user_id': user_id,
            'company_id': payload['company_id'],
            'role_id': payload['role_id'],
            'round_id': payload['round_id'],
            'attempt_no': attempt_no,
            'score': payload['score'],
            'outcome': outcome,
            'breakdown': dump(breakdown_data),
            'created_at': datetime.now(UTC).isoformat()
        }
        db.execute('INSERT INTO attempts VALUES (:id,:user_id,:company_id,:role_id,:round_id,:attempt_no,:score,:outcome,:breakdown,:created_at)', record)
    
    # Synchronize with Attempt History & Best-Score Engine
    try:
        from .attempt_history import record_assessment_attempt
        t_scores = payload.get('topic_scores') or {}
        sorted_topics = sorted(t_scores.keys(), key=lambda k: t_scores[k]) if t_scores else []
        weak_t = sorted_topics[:2] if sorted_topics else []
        strong_t = sorted_topics[-2:] if len(sorted_topics) >= 2 else sorted_topics

        record_assessment_attempt(
            user_id=user_id,
            company_id=payload['company_id'],
            job_role_id=payload.get('role_id', 'default_role'),
            assessment_type=round_.get('type', 'TECHNICAL_ASSESSMENT').upper(),
            assessment_title=f"{blueprint['name']} - {round_['name']}",
            score=float(payload['score']),
            max_score=100.0,
            duration_seconds=int(payload.get('time_seconds', 1800)),
            topic_breakdown=t_scores,
            weak_topics=weak_t,
            strengths=strong_t,
            ai_feedback=f"Outcome: {outcome}. Performance rating: {performance_band(payload['score'])}."
        )
    except Exception:
        pass

    recovery = create_recovery_plan(user_id, payload, round_) if outcome in ('FAIL','PARTIAL') else None
    if outcome in ('PASS', 'EXCELLENT'):
        queue_email(user_id, 'ROUND_PASSED', f"{blueprint['name']}: {round_['name']} cleared", f"You cleared {round_['name']} with {payload['score']}/100. Your next required round is now available in PlacementOS.", datetime.now(UTC).isoformat())
    return {'attempt': {**record, 'breakdown':load(record['breakdown'])}, 'journey': current_journey(user_id,payload['company_id'],payload['role_id']), 'recovery_plan': recovery}

def create_recovery_plan(user_id: str, payload: dict, round_: dict) -> dict:
    topic_scores = payload.get('topic_scores') or {}
    weak = sorted(topic_scores or {topic: 50 for topic in round_['topics']}, key=lambda topic: topic_scores.get(topic, 50))[:3]
    due = datetime.now(UTC).date() + timedelta(days=7)
    days = [{'day': i + 1, 'focus': weak[i % len(weak)], 'activity': 'Learn concept and solve focused practice', 'minutes': 60, 'completed': False} for i in range(7)]
    plan = {'id':str(uuid4()), 'company_id':payload['company_id'], 'failed_round_id':round_['id'], 'retake_due':due.isoformat(), 'weak_topics':weak, 'days':days, 'reason':'Generated from this attempt’s topic scores and company round requirements.'}
    with connection() as db: db.execute('INSERT INTO plans VALUES (?,?,?,?,?,?,?)', (plan['id'],user_id,plan['company_id'],plan['failed_round_id'],plan['retake_due'],dump(plan),datetime.now(UTC).isoformat()))
    bp = company(payload.get('company_id', ''))
    c_name = bp['name'] if bp else payload.get('company_id', 'Company')
    weak_str = ', '.join(weak) if weak else 'Core Concepts'
    # Queue candidate email notifications with scheduled retest date
    try:
        from .email_outbox import queue_email, deliver_due
        queue_email(
            user_id,
            'RECOVERY_ROADMAP_ASSIGNED',
            f"PlacementOS: 7-Day Precision Recovery Roadmap Activated — Scheduled Retest: {due.isoformat()}",
            f"Your 7-day personalized recovery roadmap for {c_name} has been activated.\nIdentified focus areas: {weak_str}.\nScheduled Final Retest Date: {due.isoformat()}.\n\nAccess your roadmap: http://localhost:5173/app/roadmap?mode=recovery",
            datetime.now(UTC).isoformat()
        )
        remind_due = (due - timedelta(days=1)).isoformat()
        queue_email(
            user_id,
            'RECOVERY_RETEST_REMINDER',
            f"PlacementOS Retest Reminder: Your Final Assessment is Scheduled for Tomorrow ({due.isoformat()})",
            f"Reminder: You have completed your structured 6-day revision for {c_name}.\nYour Day 7 Final Retest Assessment is scheduled for tomorrow ({due.isoformat()}).\n\nTake your retest: http://localhost:5173/app/roadmap?mode=recovery",
            remind_due
        )
        deliver_due()
    except Exception:
        pass
    return plan

def complete_plan_day(user_id: str, plan_id: str, day_number: int) -> dict:
    with connection() as db:
        row = db.execute('SELECT payload FROM plans WHERE id=? AND user_id=?', (plan_id, user_id)).fetchone()
        if not row: raise ValueError('Recovery plan not found')
        plan = load(row['payload'])
        if day_number < 1 or day_number > len(plan['days']): raise ValueError('Unknown recovery-plan day')
        plan['days'][day_number - 1]['completed'] = True
        db.execute('UPDATE plans SET payload=? WHERE id=?', (dump(plan), plan_id))
    return plan

def history(user_id: str, company_id: str, role_id: str) -> dict:
    with connection() as db:
        attempts = [dict(row) for row in db.execute('SELECT * FROM attempts WHERE user_id=? AND company_id=? AND role_id=? ORDER BY created_at DESC', (user_id, company_id, role_id)).fetchall()]
        plans = [load(row['payload']) for row in db.execute('SELECT payload FROM plans WHERE user_id=? AND company_id=? ORDER BY created_at DESC', (user_id, company_id)).fetchall()]
    return {'attempts': [{**item, 'breakdown': load(item['breakdown'])} for item in attempts], 'recovery_plans': plans}

def readiness(user_id: str, company_id: str, role_id: str) -> dict:
    blueprint = company(company_id)
    with connection() as db: rows = db.execute('SELECT * FROM attempts WHERE user_id=? AND company_id=? AND role_id=? ORDER BY created_at DESC',(user_id,company_id,role_id)).fetchall()
    latest = {}; [latest.setdefault(row['round_id'], row) for row in rows]
    components = [{'round':r['name'], 'weight':round(100/len(blueprint['rounds'])), 'score':float(latest[r['id']]['score']) if r['id'] in latest else 0, 'status':latest[r['id']]['outcome'] if r['id'] in latest else 'NOT_ATTEMPTED'} for r in blueprint['rounds']]
    score = round(sum(item['score'] * item['weight'] for item in components) / 100)
    return {'company_id':company_id,'role_id':role_id,'preparation_readiness':score,'components':components,'explanation':'Preparation readiness summarizes completed company-specific practice. It is not a probability of selection.'}

def request_early_retake(user_id: str, plan_id: str) -> dict:
    with connection() as db:
        row = db.execute('SELECT payload FROM plans WHERE id=? AND user_id=?', (plan_id, user_id)).fetchone()
        if not row:
            raise ValueError('Recovery plan not found')
        plan = load(row['payload'])
        plan['early_retake_unlocked'] = True
        plan['early_retake_unlocked_at'] = datetime.now(UTC).isoformat()
        db.execute('UPDATE plans SET payload=? WHERE id=? AND user_id=?', (dump(plan), plan_id, user_id))
    return plan

