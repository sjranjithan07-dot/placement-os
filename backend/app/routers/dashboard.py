from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel
from .deps import current_user
from ..database import connection, dump, load
from ..services.company_intelligence import company as get_company
from ..services.journey import current_journey, submit as submit_journey
from ..data.companies import COMPANIES

router = APIRouter(tags=['frontend dashboard'])

# ── helpers ──────────────────────────────────────────────────────────────
def _user_profile(user_id: str) -> dict:
    with connection() as db:
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user_id,)).fetchone()
    return load(row['payload']) if row else {}

def _valid_company_id(company_id: str) -> bool:
    return any(c['id'] == company_id for c in COMPANIES)

def _pick_company(profile: dict) -> tuple[str, str]:
    """Return (company_id, role_id) from the user's target companies, falling back to tcs."""
    targets = profile.get('targetCompanies') or []
    # normalise to lowercase ids
    for raw in targets:
        cid = raw.lower().replace(' ', '_')
        if _valid_company_id(cid):
            bp = get_company(cid)
            if bp:
                return cid, bp['roles'][0]['id']
    # fallback
    return 'tcs', 'fresher-sde'

# ── routes ────────────────────────────────────────────────────────────────

@router.get('/api/assessments/summary')
def assessment_summary(user: dict = Depends(current_user)):
    profile = _user_profile(user['id'])
    company_id, role_id = _pick_company(profile)

    with connection() as db:
        all_attempts = db.execute(
            'SELECT score FROM attempts WHERE user_id=? ORDER BY created_at DESC',
            (user['id'],)
        ).fetchall()

    scores = [a['score'] for a in all_attempts]
    avg_score = round(sum(scores) / len(scores)) if scores else 0

    try:
        journey = current_journey(user['id'], company_id, role_id)
        rounds = journey['rounds']
    except Exception:
        rounds = []

    return {
        'data': {
            'overallReadiness': avg_score,
            'completedRounds': sum(bool(item['latest_attempt']) for item in rounds),
            'totalRounds': len(rounds),
            'targetCompany': company_id,
            'targetRole': role_id,
            'rounds': [
                {
                    'roundId': item['id'],
                    'title': item['name'],
                    'roundNumber': item['order'],
                    'status': item['status'].lower(),
                    'score': item['latest_attempt']['score'] if item['latest_attempt'] else 0,
                    'cutoff': item.get('thresholds', {}).get('pass', 70) if isinstance(item.get('thresholds'), dict) else 70,
                    'lastAttemptDate': item['latest_attempt']['created_at'] if item['latest_attempt'] else 'Not attempted',
                    'primaryGapIdentified': item['topics'][0] if item.get('topics') else '',
                }
                for item in rounds
            ],
        },
        'status': 200,
    }


class AssessmentSubmitGenericIn(BaseModel):
    roundId: str | None = None
    round_id: str | None = None
    score: float
    companyId: str | None = None
    company_id: str | None = None
    roleId: str | None = None
    role_id: str | None = None
    topicScores: dict[str, float] | None = None
    topic_scores: dict[str, float] | None = None
    timeSeconds: int | None = None
    time_seconds: int | None = None


@router.post('/api/assessments/submit', status_code=200)
def submit_assessment_generic(payload: AssessmentSubmitGenericIn, user: dict = Depends(current_user)):
    """Persists assessment round results, updates readiness score, and syncs attempt history."""
    profile = _user_profile(user['id'])
    default_company, default_role = _pick_company(profile)
    company_id = payload.company_id or payload.companyId or default_company
    role_id = payload.role_id or payload.roleId or default_role

    raw_round = str(payload.round_id or payload.roundId or 'round-1').lower()
    if 'aptitude' in raw_round or raw_round == '1':
        round_id = 'round-1'
    elif 'code' in raw_round or 'coding' in raw_round or raw_round == '2':
        round_id = 'round-2'
    elif 'interview' in raw_round or raw_round == '3':
        round_id = 'round-3'
    else:
        round_id = raw_round

    topics = payload.topic_scores or payload.topicScores or {}
    duration = payload.time_seconds or payload.timeSeconds or 1800

    submission_dict = {
        'company_id': company_id,
        'role_id': role_id,
        'round_id': round_id,
        'score': float(payload.score),
        'topic_scores': topics,
        'time_seconds': int(duration)
    }

    blueprint = get_company(company_id)
    round_match = None
    if blueprint:
        round_match = next((item for item in blueprint.get('rounds', []) if item['id'] == round_id or item.get('canonical_id') == round_id or f"round-{item.get('order')}" == str(round_id)), None)
    assessment_type = round_match.get('type', 'TECHNICAL_ASSESSMENT').upper() if round_match else 'DIAGNOSTIC_ASSESSMENT'

    try:
        res = submit_journey(user['id'], submission_dict)
    except PermissionError:
        from datetime import UTC, datetime
        from uuid import uuid4
        from ..services.attempt_history import record_assessment_attempt

        record_assessment_attempt(
            user_id=user['id'],
            company_id=company_id,
            job_role_id=role_id,
            assessment_type=assessment_type,
            assessment_title=f"{company_id.upper()} Assessment - {round_id}",
            score=float(payload.score),
            max_score=100.0,
            duration_seconds=int(duration),
            topic_breakdown=topics
        )

        with connection() as db:
            cnt_row = db.execute(
                'SELECT COUNT(*) FROM attempts WHERE user_id=? AND company_id=? AND role_id=? AND round_id=?',
                (user['id'], company_id, role_id, round_id)
            ).fetchone()
            attempt_no = (cnt_row[0] if cnt_row else 0) + 1
            rec = {
                'id': str(uuid4()),
                'user_id': user['id'],
                'company_id': company_id,
                'role_id': role_id,
                'round_id': round_id,
                'attempt_no': attempt_no,
                'score': float(payload.score),
                'outcome': 'RECORDED',
                'breakdown': dump({'topic_scores': topics, 'time_seconds': duration}),
                'created_at': datetime.now(UTC).isoformat()
            }
            db.execute(
                'INSERT INTO attempts VALUES (:id,:user_id,:company_id,:role_id,:round_id,:attempt_no,:score,:outcome,:breakdown,:created_at)',
                rec
            )

        res = {'attempt': {'score': payload.score, 'outcome': 'RECORDED'}, 'journey': current_journey(user['id'], company_id, role_id)}

    with connection() as db:
        all_attempts = db.execute(
            'SELECT score FROM attempts WHERE user_id=? ORDER BY created_at DESC',
            (user['id'],)
        ).fetchall()

    scores = [a['score'] for a in all_attempts]
    new_readiness = round(sum(scores) / len(scores)) if scores else int(payload.score)

    return {
        'data': {
            'success': True,
            'newReadiness': new_readiness,
            'score': payload.score,
            'round_id': round_id,
            'attempt': res.get('attempt'),
            'journey': res.get('journey'),
            'recovery_plan': res.get('recovery_plan')
        },
        'status': 200
    }


@router.get('/api/skills/profile')
def skill_profile(user: dict = Depends(current_user)):
    profile = _user_profile(user['id'])
    company_id, role_id = _pick_company(profile)

    with connection() as db:
        attempts = db.execute(
            'SELECT breakdown, created_at FROM attempts WHERE user_id=?',
            (user['id'],)
        ).fetchall()

    if not attempts:
        return {'data': [], 'status': 200}

    topic_maps = [load(a['breakdown']).get('topic_scores', {}) for a in attempts]

    def avg(key_aliases: list[str]) -> int:
        vals = [s.get(k, 0) for s in topic_maps for k in key_aliases if s.get(k)]
        return round(sum(vals) / len(vals)) if vals else 0

    coding_avg    = avg(['Arrays', 'Coding', 'DSA'])
    aptitude_avg  = avg(['Aptitude', 'Logic', 'Quantitative'])
    interview_avg = avg(['Interview', 'Behavioral', 'STAR'])

    data = [
        {
            'id': 'coding',
            'name': 'Coding & Problem Solving',
            'score': coding_avg,
            'level': 'Proficient' if coding_avg >= 75 else 'Developing',
            'benchmarkScore': 80,
            'category': 'Technical',
            'evidence': [f'Verified from {len(attempts)} attempt(s)'],
            'recommendation': 'Practice boundary conditions and time complexity optimization.',
        },
        {
            'id': 'aptitude',
            'name': 'Quantitative & Logic Aptitude',
            'score': aptitude_avg,
            'level': 'Proficient' if aptitude_avg >= 75 else 'Developing',
            'benchmarkScore': 75,
            'category': 'Aptitude',
            'evidence': [f'Verified from {len(attempts)} attempt(s)'],
            'recommendation': 'Drill speed-based quantitative problems.',
        },
        {
            'id': 'interview',
            'name': 'Interview Communication',
            'score': interview_avg,
            'level': 'Proficient' if interview_avg >= 75 else 'Developing',
            'benchmarkScore': 78,
            'category': 'Behavioral',
            'evidence': [f'Verified from {len(attempts)} attempt(s)'],
            'recommendation': 'Use STAR format for all behavioral answers.',
        },
    ]
    return {'data': data, 'status': 200}


@router.get('/api/skills/gaps')
def skill_gaps(user: dict = Depends(current_user)):
    profile = _user_profile(user['id'])
    company_id, _ = _pick_company(profile)

    with connection() as db:
        attempts = db.execute(
            'SELECT breakdown FROM attempts WHERE user_id=? ORDER BY created_at DESC LIMIT 10',
            (user['id'],)
        ).fetchall()

    if not attempts:
        return {'data': [], 'status': 200}

    topic_maps = [load(a['breakdown']).get('topic_scores', {}) for a in attempts]

    def avg(key_aliases: list[str]) -> int:
        vals = [s.get(k, 0) for s in topic_maps for k in key_aliases if s.get(k)]
        return round(sum(vals) / len(vals)) if vals else 0

    gaps = []
    checks = [
        ('DSA',       ['Arrays', 'Coding', 'DSA'],        78,  'Coding',     '/app/practice/coding',    'Practice DSA Drills'),
        ('Aptitude',  ['Aptitude', 'Logic', 'Quant'],     72,  'Aptitude',   '/app/assessment',         'Take Aptitude Test'),
        ('Interview', ['Interview', 'Behavioral', 'STAR'],80,  'Behavioral', '/app/interview',          'Start Mock Interview'),
    ]
    for skill_id, aliases, target, category, route, cta in checks:
        current = avg(aliases)
        gap = target - current
        if gap > 0:
            gaps.append({
                'id': f'gap_{skill_id.lower()}',
                'skillName': skill_id,
                'category': category,
                'currentScore': current,
                'targetScore': target,
                'gap': gap,
                'priority': 'High' if gap >= 15 else 'Medium',
                'evidence': [f'Based on {len(attempts)} assessment(s) for {company_id}.'],
                'recommendation': f'Close {gap}-point gap before next round.',
                'practiceTopics': aliases,
                'practiceRoute': route,
                'practiceCta': cta,
            })
    return {'data': gaps, 'status': 200}


@router.get('/api/recommendations')
def recommendations(user: dict = Depends(current_user)):
    profile = _user_profile(user['id'])
    company_id, _ = _pick_company(profile)
    target_role = profile.get('targetRole', 'Software Engineer')

    with connection() as db:
        attempt_count = db.execute(
            'SELECT COUNT(*) FROM attempts WHERE user_id=?', (user['id'],)
        ).fetchone()[0]

    recs = []

    if attempt_count == 0:
        recs.append({
            'id': 'rec_baseline',
            'skill': 'Baseline Diagnostic',
            'priority': 'High',
            'why': f'You have not taken any assessments yet. Start with the baseline to unlock your {company_id.title()} roadmap.',
            'recommendedTopics': ['Aptitude', 'Coding', 'Communication'],
            'action': 'Take your first diagnostic assessment.',
            'practiceRoute': '/app/assessment',
            'practiceButtonText': 'Start Assessment',
            'estimatedMinutes': 45,
        })
    else:
        recs.append({
            'id': 'rec_star',
            'skill': 'STAR Behavioral Structuring',
            'priority': 'High',
            'why': f'Technical answers for {company_id.title()} benefit from clearer outcome statements.',
            'recommendedTopics': ['Situation Framing', 'Measured Results'],
            'action': 'Complete a timed technical interview.',
            'practiceRoute': '/app/interview',
            'practiceButtonText': 'Start Interview',
            'estimatedMinutes': 15,
        })
        recs.append({
            'id': 'rec_dsa',
            'skill': 'Data Structures & Algorithms',
            'priority': 'Medium',
            'why': f'{company_id.title()} coding rounds require consistent DSA performance.',
            'recommendedTopics': ['Hash Maps', 'Trees', 'Dynamic Programming'],
            'action': 'Run a focused DSA drill session.',
            'practiceRoute': '/app/practice/coding',
            'practiceButtonText': 'Practice Coding',
            'estimatedMinutes': 30,
        })
    return {'data': recs, 'status': 200}


@router.get('/api/roadmap')
def roadmap(duration: int = 7, user: dict = Depends(current_user)):
    profile = _user_profile(user['id'])
    company_id, _ = _pick_company(profile)
    count = duration if duration in (7, 14, 30) else 7

    # Company-specific topic ordering
    bp = get_company(company_id)
    topics = [t for r in bp['rounds'] for t in r.get('topics', [])] if bp else []
    # Pad with generic topics if needed
    generic = ['Arrays + Hashing', 'Two Pointers', 'Binary Search', 'Trees', 'Graphs', 'Company-style practice', 'Mock test']
    all_topics = (topics + generic)[:count]

    days = [
        {
            'dayNumber': i + 1,
            'title': all_topics[i] if i < len(all_topics) else f'Practice Day {i+1}',
            'category': 'Coding' if i < count - 2 else ('Mock' if i == count - 1 else 'Review'),
            'durationMinutes': 60,
            'status': 'active' if i == 0 else 'locked',
            'practiceRoute': '/app/practice/coding',
            'description': f'Targeted practice for {company_id.title()} round {(i // 2) + 1}.',
        }
        for i in range(count)
    ]
    return {
        'data': {
            'durationDays': count,
            'title': f'{count}-Day {company_id.title()} Prep Plan',
            'focusArea': f'{company_id.title()}-specific coding and communication gaps',
            'completedDays': 0,
            'totalDays': count,
            'days': days,
        },
        'status': 200,
    }


@router.post('/api/interviews/evaluate')
def evaluate_legacy(payload: dict, user: dict = Depends(current_user)):
    text = str(payload.get('answerText', ''))
    words = len(text.split())
    star = any(kw in text.lower() for kw in ('situation', 'task', 'action', 'result'))
    score = min(95, 60 + words // 3 + (10 if star else 0))
    return {
        'data': {
            'clarityScore': min(90, 60 + words // 2),
            'depthScore': min(90, 55 + words // 3),
            'structureScore': 86 if star else 62,
            'overallScore': score,
            'qualitativeLevel': 'Good' if score >= 75 else 'Developing',
            'starMethodFollowed': star,
            'strengths': ['Direct answer provided'],
            'improvements': ['Use a clearer STAR structure.' if not star else 'Add quantifiable outcome metrics.'],
            'evidencePoints': [{'label': 'STAR Alignment', 'status': 'good' if star else 'needs_improvement', 'note': 'STAR structure detected' if star else 'Add explicit Situation, Task, Action, Result.'}],
            'suggestedAnswerSnippet': 'State the situation, your individual action, and a measurable result.',
        },
        'status': 200,
    }


@router.get('/api/resume/analysis')
def resume_analysis(user: dict = Depends(current_user)):
    with connection() as db:
        resume_row = db.execute(
            'SELECT filename, extracted_text, profile_patch, created_at FROM resumes WHERE user_id=? ORDER BY created_at DESC LIMIT 1',
            (user['id'],)
        ).fetchone()

    if not resume_row:
        return {
            'data': {
                'overallScore': 0,
                'thresholdScore': 80,
                'fileName': 'No resume uploaded',
                'targetRole': 'Software Engineer',
                'lastScannedText': 'Upload a resume to begin analysis',
                'parserCompatibilityRate': 0,
                'readabilityScore': 0,
                'metrics': [],
                'suggestions': [{'id': 'upload', 'type': 'warning', 'title': 'Upload your resume', 'description': 'Resume-aware interview questions unlock after extraction.'}],
                'keywords': {'matchRatePercent': 0, 'foundKeywords': [], 'missingKeywords': []},
            },
            'status': 200,
        }

    patch = load(resume_row['profile_patch']) if resume_row['profile_patch'] else {}
    return {
        'data': {
            'overallScore': patch.get('ats_score', 70),
            'thresholdScore': 80,
            'fileName': resume_row['filename'],
            'targetRole': patch.get('targetRole', 'Software Engineer'),
            'lastScannedText': resume_row['extracted_text'][:200] if resume_row['extracted_text'] else '',
            'parserCompatibilityRate': patch.get('parser_rate', 85),
            'readabilityScore': patch.get('readability', 75),
            'metrics': patch.get('metrics', []),
            'suggestions': patch.get('suggestions', []),
            'keywords': patch.get('keywords', {'matchRatePercent': 0, 'foundKeywords': [], 'missingKeywords': []}),
        },
        'status': 200,
    }


@router.post('/api/resume/rescan')
def resume_rescan(_: dict = Depends(current_user)):
    return {'data': {'score': 0, 'parserRate': 0}, 'status': 200}


@router.get('/api/reassessments')
def reassessments(user: dict = Depends(current_user)):
    with connection() as db:
        attempts = db.execute(
            'SELECT score, created_at FROM attempts WHERE user_id=? ORDER BY created_at ASC',
            (user['id'],)
        ).fetchall()

    if not attempts:
        return {
            'data': {
                'initialReadiness': 0, 'currentReadiness': 0, 'readinessImprovement': 0,
                'initialDate': 'Not started', 'currentDate': 'Not started',
                'daysBetween': 0, 'totalDrillsCompleted': 0, 'skills': [], 'history': [],
                'nextReassessmentDate': 'Complete your first assessment to begin tracking.',
            },
            'status': 200,
        }

    first = dict(attempts[0])
    last  = dict(attempts[-1])
    improvement = round(last['score'] - first['score'], 1)

    return {
        'data': {
            'initialReadiness': round(first['score']),
            'currentReadiness': round(last['score']),
            'readinessImprovement': improvement,
            'initialDate': first['created_at'][:10],
            'currentDate': last['created_at'][:10],
            'daysBetween': len(attempts),
            'totalDrillsCompleted': len(attempts),
            'skills': [],
            'history': [{'date': dict(a)['created_at'][:10], 'score': round(dict(a)['score'])} for a in attempts],
            'nextReassessmentDate': 'Keep practicing to trigger next reassessment.',
        },
        'status': 200,
    }


class ReadinessAuditIn(BaseModel):
    score: int
    completed_count: int
    total_count: int
    tier: str = 'General'
    checked_items: list[str] = []


@router.post('/api/readiness-audit')
def save_readiness_audit(payload: ReadinessAuditIn, request: Request):
    token = request.headers.get('Authorization', '').replace('Bearer ', '').strip()
    user_id = None
    if token:
        try:
            from ..core.security import verify_token
            user_id = verify_token(token)
        except Exception:
            user_id = None

    if user_id:
        with connection() as db:
            row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user_id,)).fetchone()
            if row:
                prof = load(row['payload'])
                prof['readinessScore'] = payload.score
                prof['readinessAudit'] = payload.model_dump()
                db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(prof), user_id))

    return {
        'data': {
            'saved': bool(user_id),
            'score': payload.score,
            'tier': payload.tier,
            'message': 'Readiness audit synced to candidate profile.' if user_id else 'Readiness calculated. Sign in to track your 7-day adaptive roadmap.'
        },
        'status': 200
    }

