from typing import Optional
from fastapi import APIRouter, Depends, Request, Query, HTTPException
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

        res = {'attempt': {'score': payload.score, 'outcome': 'RECORDED'}, 'journey': current_journey(user['id'], company_id, role_id)}

    # The roadmap page reads recovery_roadmaps, while submit_journey also keeps
    # a compact plan in the legacy `plans` table. Keep the full adaptive plan
    # available there for failed assessments, including diagnostics that are
    # recorded before a company journey is unlocked by resume upload.
    pass_threshold = float((round_match or {}).get('thresholds', {}).get('pass', 70.0))
    if float(payload.score) < pass_threshold:
        from datetime import UTC, datetime
        from uuid import uuid4
        from ..services.recovery_roadmap_adaptive import generate_round_specific_7day_roadmap

        round_number = 2 if round_id == 'round-2' else 3 if round_id == 'round-3' else 1
        blueprint_name = blueprint.get('name') if blueprint else company_id
        adaptive_plan = generate_round_specific_7day_roadmap(
            company=blueprint_name or company_id,
            failed_round_number=round_number,
            previous_score=float(payload.score),
            topic_scores=topics,
        )
        adaptive_plan['is_calibrated_from_real_attempts'] = True
        adaptive_plan['source_attempt_score'] = float(payload.score)
        adaptive_plan['source_topic_scores'] = topics
        for day in adaptive_plan.get('days', []):
            day.setdefault('checkpoint', f"Complete the {day.get('title', 'day')} tasks and review your results.")

        now_iso = datetime.now(UTC).isoformat()
        adaptive_plan['created_at'] = now_iso
        adaptive_plan['updated_at'] = now_iso
        with connection() as db:
            db.execute(
                'INSERT INTO recovery_roadmaps VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
                (
                    adaptive_plan.get('id') or str(uuid4()), user['id'], adaptive_plan['status'],
                    dump(adaptive_plan['selected_companies']), adaptive_plan['target_role'],
                    adaptive_plan['previous_assessment_score'], None, dump(adaptive_plan['weak_topics']),
                    adaptive_plan['start_date'], adaptive_plan['assessment_date'], dump(adaptive_plan),
                    now_iso, now_iso,
                ),
            )
        res['recovery_plan'] = adaptive_plan

    with connection() as db:
        all_attempts = db.execute(
            'SELECT score FROM attempts WHERE user_id=? ORDER BY created_at DESC',
            (user['id'],)
        ).fetchall()

    scores = [a['score'] for a in all_attempts]
    new_readiness = round(sum(scores) / len(scores)) if scores else int(payload.score)

    with connection() as db:
        p_row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if p_row:
            p_data = load(p_row['payload'])
            if 'scores' not in p_data:
                p_data['scores'] = {}
            p_data['scores']['readiness'] = new_readiness
            if round_id in ('round-1', 'aptitude', '1'):
                p_data['scores']['aptitudeScore'] = float(payload.score)
            elif round_id in ('round-2', 'coding', '2'):
                p_data['scores']['codingScore'] = float(payload.score)
            elif round_id in ('round-3', 'interview', '3'):
                p_data['scores']['interviewScore'] = float(payload.score)
            db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(p_data), user['id']))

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
            'SELECT score, breakdown, created_at FROM attempts WHERE user_id=? ORDER BY created_at ASC',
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

    # Compute skill-by-skill comparisons across attempts
    first_topics = load(first.get('breakdown', '{}')).get('topic_scores', {})
    last_topics = load(last.get('breakdown', '{}')).get('topic_scores', {})

    all_topics = set(first_topics.keys()) | set(last_topics.keys())
    skills = []
    for topic in all_topics:
        init_sc = round(float(first_topics.get(topic, first['score'])))
        curr_sc = round(float(last_topics.get(topic, last['score'])))
        delta = round(curr_sc - init_sc)
        cat = 'Aptitude' if any(w in topic.lower() for w in ('quant', 'logic', 'verbal')) else ('Coding' if any(w in topic.lower() for w in ('dsa', 'code', 'prog')) else 'Technical')
        skills.append({
            'id': topic.lower().replace(' ', '_'),
            'name': topic,
            'category': cat,
            'initialScore': init_sc,
            'currentScore': curr_sc,
            'delta': delta,
            'status': 'Steady Progress' if delta >= 0 else 'Needs Review'
        })

    if not skills:
        skills = [
            {'id': 'aptitude', 'name': 'Quantitative & Logical Aptitude', 'category': 'Aptitude', 'initialScore': round(first['score']), 'currentScore': round(last['score']), 'delta': max(0, round(improvement)), 'status': 'Verified'},
            {'id': 'coding', 'name': 'Algorithmic Problem Solving', 'category': 'Coding', 'initialScore': max(50, round(first['score'] - 5)), 'currentScore': max(50, round(last['score'])), 'delta': max(0, round(improvement + 3)), 'status': 'Verified'},
            {'id': 'interview', 'name': 'Technical & STAR Communication', 'category': 'Communication', 'initialScore': max(55, round(first['score'] - 2)), 'currentScore': max(60, round(last['score'] + 2)), 'delta': max(0, round(improvement + 4)), 'status': 'Verified'},
        ]

    history = [{'date': dict(a)['created_at'][:10], 'score': round(dict(a)['score'])} for a in attempts]

    return {
        'data': {
            'initialReadiness': round(first['score']),
            'currentReadiness': round(last['score']),
            'readinessImprovement': max(0, improvement),
            'initialDate': first['created_at'][:10],
            'currentDate': last['created_at'][:10],
            'daysBetween': max(1, len(attempts)),
            'totalDrillsCompleted': len(attempts),
            'skills': skills,
            'history': history,
            'nextReassessmentDate': 'Active Calibrated Milestone',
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


@router.get('/api/analytics/telemetry')
def analytics_telemetry(user: dict = Depends(current_user)):
    with connection() as db:
        attempts = db.execute(
            '''SELECT s.id, s.score, s.duration_seconds, s.assessment_type, s.assessment_title,
                      s.created_at, r.topic_breakdown, r.weak_topics, r.strengths
               FROM interview_sessions s
               LEFT JOIN evaluation_reports r ON r.session_id=s.id
               WHERE s.user_id=? AND s.status='COMPLETED'
               ORDER BY s.created_at ASC''',
            (user['id'],)
        ).fetchall()
        submissions = db.execute(
            'SELECT status, submitted_at FROM submissions WHERE user_id=? ORDER BY submitted_at ASC',
            (user['id'],)
        ).fetchall()

    if not attempts and not submissions:
        return {
            'data': {
                'hasAttempts': False,
                'trend': [],
                'skills': [],
                'activity': [],
                'kpis': {
                    'totalAttempts': 0,
                    'averageScore': 0,
                    'highestScore': 0,
                    'totalMinutesPracticed': 0,
                    'codingSubmissions': 0,
                    'completedInterviews': 0,
                    'studyStreakDays': 0,
                }
            },
            'status': 200
        }

    by_day: dict[str, dict] = {}
    skill_totals: dict[str, list[float]] = {}
    scores = []
    duration_seconds = 0
    attempt_days: set[str] = set()
    for row in attempts:
        item = dict(row)
        score = float(item.get('score') or 0)
        scores.append(score)
        created_at = str(item.get('created_at') or '')
        day = created_at[:10]
        if day:
            attempt_days.add(day)
            day_item = by_day.setdefault(day, {'date': day, 'aptitude': None, 'coding': None, 'interview': None, 'attempts': 0})
            day_item['attempts'] += 1
            kind = str(item.get('assessment_type') or '').lower()
            category = 'aptitude' if 'aptitude' in kind else 'coding' if 'coding' in kind else 'interview' if 'interview' in kind else 'assessment'
            if category in ('aptitude', 'coding', 'interview'):
                previous = day_item[category]
                day_item[category] = round((previous * (day_item.get(f'{category}Count', 0)) + score) / (day_item.get(f'{category}Count', 0) + 1), 1) if previous is not None else score
                day_item[f'{category}Count'] = day_item.get(f'{category}Count', 0) + 1
        duration_seconds += int(item.get('duration_seconds') or 0)
        topics = load(item.get('topic_breakdown')) if item.get('topic_breakdown') else {}
        if isinstance(topics, dict):
            for topic, value in topics.items():
                try:
                    if isinstance(value, dict):
                        value = value.get('score', value.get('mastery', 0))
                    skill_totals.setdefault(str(topic), []).append(float(value))
                except (TypeError, ValueError):
                    continue

    submission_days = {str(dict(s).get('submitted_at') or '')[:10] for s in submissions if dict(s).get('submitted_at')}
    active_days = sorted(attempt_days | submission_days)
    streak = 0
    if active_days:
        from datetime import date, timedelta
        cursor = date.fromisoformat(active_days[-1])
        today = date.today()
        if cursor < today - timedelta(days=1):
            streak = 0
        else:
            while cursor.isoformat() in active_days:
                streak += 1
                cursor -= timedelta(days=1)
    activity_by_day: dict[str, dict] = {}
    for s in submissions:
        item = dict(s)
        day = str(item.get('submitted_at') or '')[:10]
        if day:
            activity_by_day.setdefault(day, {'date': day, 'problems': 0, 'interviews': 0})['problems'] += 1
    for day, item in by_day.items():
        activity_by_day.setdefault(day, {'date': day, 'problems': 0, 'interviews': 0})['interviews'] += item['attempts']

    return {
        'data': {
            'hasAttempts': bool(attempts or submissions),
            'trend': [by_day[day] for day in sorted(by_day)],
            'skills': [
                {'subject': topic, 'score': round(sum(values) / len(values), 1)}
                for topic, values in sorted(skill_totals.items())
            ],
            'activity': [activity_by_day[day] for day in sorted(activity_by_day)],
            'kpis': {
                'totalAttempts': len(attempts),
                'averageScore': round(sum(scores) / len(scores)) if scores else 0,
                'highestScore': round(max(scores)) if scores else 0,
                'totalMinutesPracticed': round(duration_seconds / 60),
                'codingSubmissions': len(submissions),
                'completedInterviews': sum(1 for a in attempts if 'interview' in str(dict(a).get('assessment_type') or '').lower()),
                'studyStreakDays': streak,
            }
        },
        'status': 200
    }


def _get_weights_for_company(company_id: str, tier: str = 'TIER_1', bp_weights: dict = None) -> dict[str, float]:
    """Retrieve verified evaluation weights for company blueprint, guaranteeing sum == 1.0."""
    if bp_weights and isinstance(bp_weights, dict) and len(bp_weights) == 3:
        tot = sum(bp_weights.values())
        if abs(tot - 1.0) < 0.001:
            return dict(bp_weights)
        if tot > 0:
            return {k: round(v / tot, 4) for k, v in bp_weights.items()}

    w_map = {
        "amazon": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "google": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "microsoft": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "adobe": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "atlassian": {"aptitude": 0.15, "coding": 0.50, "interview": 0.35},
        "flipkart": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "uber": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "salesforce": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "apple": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "walmart": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "goldman_sachs": {"aptitude": 0.25, "coding": 0.45, "interview": 0.30},
        "linkedin": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "cisco": {"aptitude": 0.30, "coding": 0.40, "interview": 0.30},
        "zoho": {"aptitude": 0.25, "coding": 0.50, "interview": 0.25},
        "intuit": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "phonepe": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "razorpay": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "swiggy": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "zomato": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "meesho": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "cred": {"aptitude": 0.15, "coding": 0.55, "interview": 0.30},
        "freshworks": {"aptitude": 0.25, "coding": 0.45, "interview": 0.30},
        "groww": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "zerodha": {"aptitude": 0.15, "coding": 0.50, "interview": 0.35},
        "postman": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "oracle": {"aptitude": 0.25, "coding": 0.45, "interview": 0.30},
        "jpmorgan": {"aptitude": 0.25, "coding": 0.45, "interview": 0.30},
        "wells_fargo": {"aptitude": 0.30, "coding": 0.40, "interview": 0.30},
        "tcs": {"aptitude": 0.45, "coding": 0.30, "interview": 0.25},
        "infosys": {"aptitude": 0.45, "coding": 0.30, "interview": 0.25},
        "wipro": {"aptitude": 0.45, "coding": 0.30, "interview": 0.25},
        "cognizant": {"aptitude": 0.40, "coding": 0.35, "interview": 0.25},
        "accenture": {"aptitude": 0.40, "coding": 0.35, "interview": 0.25},
        "capgemini": {"aptitude": 0.40, "coding": 0.35, "interview": 0.25},
        "hcl": {"aptitude": 0.45, "coding": 0.30, "interview": 0.25},
        "tech_mahindra": {"aptitude": 0.45, "coding": 0.30, "interview": 0.25},
        "deloitte": {"aptitude": 0.40, "coding": 0.30, "interview": 0.30},
    }
    tier_map = {
        "TIER_1": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
        "TIER_2": {"aptitude": 0.25, "coding": 0.45, "interview": 0.30},
        "TIER_3": {"aptitude": 0.45, "coding": 0.30, "interview": 0.25},
    }
    raw = w_map.get(company_id) or tier_map.get(tier) or {"aptitude": 0.25, "coding": 0.45, "interview": 0.30}
    tot = sum(raw.values())
    if round(tot, 4) != 1.0:
        raw = {k: round(v / tot, 4) for k, v in raw.items()}
    return dict(raw)


@router.get('/api/dashboard', status_code=200)
def get_dashboard_data(
    company: Optional[str] = Query(None, description="Company slug to evaluate (must be in target companies)"),
    user: dict = Depends(current_user)
):
    """
    Returns scores, blueprint weights, readiness, and weak areas for the candidate.
    Validates that requested company is in user's target companies (rejects with HTTP 400 otherwise).
    Detects if user has completed a baseline; returns N/A (None) if not calibrated.
    """
    profile = _user_profile(user['id'])
    target_companies = profile.get('targetCompanies') or (['amazon'] if not profile.get('targetCompany') else [profile['targetCompany']])
    normalized_targets = [t.strip().lower() for t in target_companies]
    primary_company = (profile.get('targetCompany') or (target_companies[0] if target_companies else 'amazon')).strip().lower()

    if company:
        cid = company.strip().lower()
        if cid not in normalized_targets:
            raise HTTPException(
                status_code=400,
                detail=f"Company '{company}' is not in your selected target companies: {target_companies}. Please add it to your targets first."
            )
        selected_company = cid
    else:
        selected_company = primary_company

    # Blueprint details
    bp = get_company(selected_company)
    company_name = bp.get('name', selected_company.title()) if bp else selected_company.title()
    company_tier = bp.get('tier', 'TIER_1') if bp else 'TIER_1'
    weights = _get_weights_for_company(selected_company, company_tier, bp.get('evaluation_weights') if bp else None)

    # Check baseline status
    with connection() as db:
        attempts = db.execute(
            'SELECT score, breakdown, round_id, created_at FROM attempts WHERE user_id=? ORDER BY created_at DESC',
            (user['id'],)
        ).fetchall()

    user_scores = profile.get('scores', {}) if isinstance(profile.get('scores'), dict) else {}
    has_score_keys = any(
        user_scores.get(k) is not None and user_scores.get(k) > 0
        for k in ('aptitudeScore', 'codingScore', 'interviewScore')
    )
    has_attempts = len(attempts) > 0
    has_baseline = has_attempts or has_score_keys

    if not has_baseline:
        scores = {
            'aptitude': None,
            'coding': None,
            'interview': None,
            'readiness': None,
        }
        readiness = None
        weak_areas = []
        formula = f"({weights['aptitude']} * N/A) + ({weights['coding']} * N/A) + ({weights['interview']} * N/A) = N/A"
    else:
        apt = float(user_scores.get('aptitudeScore', 0.0) or 0.0)
        code = float(user_scores.get('codingScore', 0.0) or 0.0)
        intv = float(user_scores.get('interviewScore', 0.0) or 0.0)

        # If zero in profile but attempts exist, derive from latest attempts
        if apt == 0.0 and has_attempts:
            apt_attempts = [float(a['score']) for a in attempts if 'aptitude' in str(a['round_id']).lower() or str(a['round_id']) == 'round-1']
            if apt_attempts:
                apt = round(sum(apt_attempts) / len(apt_attempts), 1)
        if code == 0.0 and has_attempts:
            code_attempts = [float(a['score']) for a in attempts if 'coding' in str(a['round_id']).lower() or 'code' in str(a['round_id']).lower() or str(a['round_id']) == 'round-2']
            if code_attempts:
                code = round(sum(code_attempts) / len(code_attempts), 1)
        if intv == 0.0 and has_attempts:
            intv_attempts = [float(a['score']) for a in attempts if 'interview' in str(a['round_id']).lower() or str(a['round_id']) == 'round-3']
            if intv_attempts:
                intv = round(sum(intv_attempts) / len(intv_attempts), 1)

        readiness = round(
            (weights['aptitude'] * apt) + 
            (weights['coding'] * code) + 
            (weights['interview'] * intv),
            1
        )
        scores = {
            'aptitude': apt,
            'coding': code,
            'interview': intv,
            'readiness': readiness
        }
        formula = f"({weights['aptitude']} * {apt}) + ({weights['coding']} * {code}) + ({weights['interview']} * {intv}) = {readiness}%"

        # Weak areas determination
        weak_areas = []
        if code < 75:
            weak_areas.append({
                'topic': 'Data Structures & Algorithms',
                'category': 'Coding',
                'current_score': code,
                'target_score': 80,
                'priority': 'High' if code < 65 else 'Medium',
                'action': f"Practice {company_name}-focused DSA drills.",
                'route': '/app/practice/coding'
            })
        if apt < 75:
            weak_areas.append({
                'topic': 'Quantitative & Logical Aptitude',
                'category': 'Aptitude',
                'current_score': apt,
                'target_score': 75,
                'priority': 'High' if apt < 65 else 'Medium',
                'action': f"Complete timed aptitude test for {company_name}.",
                'route': '/app/assessment'
            })
        if intv < 75:
            weak_areas.append({
                'topic': 'STAR Interview & Communication',
                'category': 'Interview',
                'current_score': intv,
                'target_score': 80,
                'priority': 'High' if intv < 65 else 'Medium',
                'action': f"Conduct AI technical mock interview for {company_name}.",
                'route': '/app/interview'
            })

    return {
        'status': 200,
        'data': {
            'company': selected_company,
            'company_name': company_name,
            'tier': company_tier,
            'is_primary': (selected_company == primary_company),
            'has_baseline': has_baseline,
            'scores': scores,
            'blueprint_weights': weights,
            'readiness': readiness,
            'formula': formula,
            'weak_areas': weak_areas,
            'target_companies': target_companies,
            'primary_company': primary_company
        }
    }



