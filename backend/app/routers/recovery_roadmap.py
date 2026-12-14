"""Router for AI-Powered 7-Day Placement Recovery & Multi-Company Preparation Roadmap.
Features:
- Round-adaptive generation (Round 1 Aptitude, Round 2 Coding & DSA, Round 3 Tech & HR Interview)
- Rich daily learning materials, practice questions, and daily mini-assessments
- Company-wise placement roadmaps (Tier 1 & Tier 2) with 8-stage preparation blueprints
- Company Switching Feature (calculates skill delta between recruiters)
- Immutable recovery roadmap history (never overwrites previous attempts)
- Empty state preserved until an assessment failure actually occurs
"""
from datetime import UTC, datetime
from typing import Any, Optional
from uuid import uuid4
import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import connection, dump, load
from ..services.company_roadmaps import (
    TIER_1_COMPANIES,
    TIER_2_COMPANIES,
    COMPANY_ROADMAP_SPECS,
    get_company_spec,
    compute_company_switching_delta,
)
from ..services.recovery_roadmap_adaptive import generate_round_specific_7day_roadmap
from ..services.recovery_roadmap import (
    DEFAULT_COMPANIES,
    get_company_meta,
)
from .deps import current_user

router = APIRouter(prefix='/api/recovery-roadmap', tags=['placement recovery roadmap'])


class SelectCompaniesIn(BaseModel):
    companies: list[str] = Field(min_length=1, max_length=15)
    target_role: str = Field(default='Software Developer', max_length=100)


class TriggerFailureIn(BaseModel):
    company: str = 'TCS'
    failed_round_number: int = Field(default=1, ge=1, le=3)
    score: float = Field(default=45.0, ge=0.0, le=100.0)
    topic_scores: Optional[dict[str, float]] = None
    failure_reason: Optional[str] = None


class DeltaSwitchIn(BaseModel):
    source_company: str
    target_company: str
    learned_skills: list[str] = []


class ToggleTaskIn(BaseModel):
    day_number: int = Field(ge=1, le=7)
    task_id: str


class Day7MockSubmitIn(BaseModel):
    new_score: float = Field(ge=0, le=100)
    topic_scores: dict[str, float] = {
        'Quantitative Aptitude': 72.0,
        'Logical Reasoning': 75.0,
        'Java Programming': 78.0,
        'DBMS': 85.0,
        'Verbal Ability': 84.0,
    }


@router.get('/company-specs')
def get_company_specifications():
    """Returns Tier 1 and Tier 2 company roadmap specifications."""
    return {
        'tier1': TIER_1_COMPANIES,
        'tier2': TIER_2_COMPANIES,
        'specs': COMPANY_ROADMAP_SPECS,
        'status': 200,
    }


@router.post('/delta-switch')
def calculate_switching_delta(payload: DeltaSwitchIn):
    """Computes missing skills and transition roadmap when switching between companies."""
    delta = compute_company_switching_delta(
        source_company=payload.source_company,
        target_company=payload.target_company,
        learned_skills=payload.learned_skills,
    )
    return {'data': delta, 'status': 200}


@router.get('/companies')
def list_supported_companies():
    """List supported companies for multi-company preparation."""
    return {'data': DEFAULT_COMPANIES, 'status': 200}


@router.post('/select-companies')
def select_companies(payload: SelectCompaniesIn, user: dict = Depends(current_user)):
    """Persist multiple target companies for the candidate."""
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        db.execute('DELETE FROM company_selections WHERE user_id=?', (user['id'],))
        for cid in payload.companies:
            db.execute(
                'INSERT INTO company_selections VALUES (?,?,?,?,?)',
                (str(uuid4()), user['id'], cid.lower(), payload.target_role, now),
            )
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if row:
            pdata = load(row['payload'])
            pdata['targetCompanies'] = [get_company_meta(c)['name'] for c in payload.companies]
            pdata['targetRole'] = payload.target_role
            db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(pdata), user['id']))

    return {
        'data': {
            'selected_companies': payload.companies,
            'target_role': payload.target_role,
            'message': f'Successfully updated multi-company targets to {len(payload.companies)} companies.',
        },
        'status': 200,
    }


@router.get('/current')
def get_current_roadmap(user: dict = Depends(current_user)):
    """Retrieve candidate's active 7-day recovery roadmap.
    Returns None if no recovery roadmap has been generated yet (empty state preserved).
    """
    with connection() as db:
        row = db.execute(
            'SELECT payload FROM recovery_roadmaps WHERE user_id=? ORDER BY created_at DESC LIMIT 1',
            (user['id'],),
        ).fetchone()

        if not row:
            # Strictly do NOT auto-generate a dummy failure plan
            return {'data': None, 'status': 200, 'message': 'No recovery roadmap available yet.'}

        return {'data': load(row['payload']), 'status': 200}


@router.get('/history')
def get_roadmap_history(user: dict = Depends(current_user)):
    """Retrieve history of all previous recovery roadmaps for the student."""
    with connection() as db:
        rows = db.execute(
            'SELECT id, status, selected_companies, target_role, previous_score, new_score, created_at, payload FROM recovery_roadmaps WHERE user_id=? ORDER BY created_at DESC',
            (user['id'],),
        ).fetchall()

        history = []
        for r in rows:
            plan_obj = load(r['payload']) if r['payload'] else {}
            history.append({
                'id': r['id'],
                'status': r['status'],
                'failed_company': plan_obj.get('failed_company') or plan_obj.get('selected_companies', ['TCS'])[0],
                'failed_round_number': plan_obj.get('failed_round_number', 1),
                'failed_round': plan_obj.get('failed_round', 'Round 1 Assessment'),
                'previous_score': r['previous_score'],
                'new_score': r['new_score'],
                'created_at': r['created_at'],
                'progress_percent': plan_obj.get('progress_percent', 0),
                'plan': plan_obj,
            })

        return {'data': history, 'status': 200}


@router.post('/trigger-failure')
def trigger_assessment_failure(payload: TriggerFailureIn, user: dict = Depends(current_user)):
    """Generates an AI-powered 7-day recovery roadmap when a candidate fails a company assessment round.
    Stores new plan in history without overwriting previous attempts.
    """
    plan = generate_round_specific_7day_roadmap(
        company=payload.company,
        failed_round_number=payload.failed_round_number,
        previous_score=payload.score,
        topic_scores=payload.topic_scores,
        failure_reason=payload.failure_reason,
    )

    now_iso = datetime.now(UTC).isoformat()
    plan['created_at'] = now_iso
    plan['updated_at'] = now_iso

    with connection() as db:
        db.execute(
            '''INSERT INTO recovery_roadmaps VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)''',
            (
                plan['id'],
                user['id'],
                plan['status'],
                json.dumps(plan['selected_companies']),
                plan['target_role'],
                plan['previous_assessment_score'],
                None,
                json.dumps(plan['weak_topics']),
                plan['start_date'],
                plan['assessment_date'],
                dump(plan),
                now_iso,
                now_iso,
            ),
        )

    return {'data': plan, 'status': 201, 'message': f'Generated 7-Day Recovery Roadmap for {payload.company} Round {payload.failed_round_number}'}


@router.post('/tasks/toggle')
@router.post('/toggle-task')
def toggle_task(payload: ToggleTaskIn, user: dict = Depends(current_user)):
    """Toggle completion of an individual daily task, persisting progress across sessions."""
    with connection() as db:
        row = db.execute(
            'SELECT id, payload FROM recovery_roadmaps WHERE user_id=? ORDER BY created_at DESC LIMIT 1',
            (user['id'],),
        ).fetchone()

        if not row:
            raise HTTPException(404, 'No active recovery roadmap found.')

        plan = load(row['payload'])
        task_found = False

        for day in plan['days']:
            if day['dayNumber'] == payload.day_number:
                for task in day['tasks']:
                    if task['id'] == payload.task_id:
                        task['completed'] = not task.get('completed', False)
                        task_found = True
                        break
                completed_count = sum(1 for t in day['tasks'] if t.get('completed'))
                day['checkpoint_completed'] = completed_count == len(day['tasks'])
                break

        if not task_found:
            raise HTTPException(404, 'Task ID not found in the specified day.')

        total_tasks = sum(len(d['tasks']) for d in plan['days'])
        completed_tasks = sum(sum(1 for t in d['tasks'] if t.get('completed')) for d in plan['days'])
        plan['completed_tasks_count'] = completed_tasks
        plan['total_tasks_count'] = total_tasks
        plan['progress_percent'] = round((completed_tasks / total_tasks) * 100) if total_tasks else 0
        plan['updated_at'] = datetime.now(UTC).isoformat()

        for i, day in enumerate(plan['days']):
            if i == 0:
                day['status'] = 'completed' if all(t.get('completed') for t in day['tasks']) else 'active'
            else:
                prev_day = plan['days'][i - 1]
                prev_done = any(t.get('completed') for t in prev_day['tasks'])
                if all(t.get('completed') for t in day['tasks']):
                    day['status'] = 'completed'
                elif prev_done or day.get('status') == 'active':
                    day['status'] = 'active'
                else:
                    day['status'] = 'locked'

        db.execute('UPDATE recovery_roadmaps SET payload=?, updated_at=? WHERE id=?', (dump(plan), plan['updated_at'], row['id']))

    return {'data': plan, 'status': 200}


@router.post('/day7-mock/submit')
def submit_day7_mock(payload: Day7MockSubmitIn, user: dict = Depends(current_user)):
    """Evaluate Day 7 Recovery Mock Assessment results and compare against previous test."""
    with connection() as db:
        row = db.execute(
            'SELECT id, payload FROM recovery_roadmaps WHERE user_id=? ORDER BY created_at DESC LIMIT 1',
            (user['id'],),
        ).fetchone()

        if not row:
            raise HTTPException(404, 'No active recovery roadmap found.')

        plan = load(row['payload'])
        prev_score = plan.get('previous_assessment_score', 48.0)
        new_score = payload.new_score
        score_delta = round(new_score - prev_score, 1)

        prev_map = {t['topic']: t['score'] for t in plan.get('previous_topic_scores', [])}
        comparison_table = []
        for topic, new_val in payload.topic_scores.items():
            old_val = prev_map.get(topic, 50.0)
            delta = round(new_val - old_val, 1)
            passed = new_val >= 70.0
            comparison_table.append({
                'topic': topic,
                'previous_score': round(old_val),
                'new_score': round(new_val),
                'delta': f'+{delta}%' if delta > 0 else f'{delta}%',
                'status': 'Mastered' if new_val >= 80 else ('Passed' if passed else 'Needs Practice'),
            })

        passed_recovery = new_score >= 70.0
        if passed_recovery:
            recommendation = {
                'outcome': 'RECOVERY_BENCHMARK_PASSED',
                'title': '🎉 Recovery Benchmark Achieved!',
                'summary': f'Excellent work! Your overall score jumped from {prev_score}% to {new_score}% (+{score_delta}% gain).',
                'next_step': 'You are now ready to advance to Round 2 Technical & Coding Preparation for your selected companies.',
                'action_label': 'Proceed to Round 2 Technical Prep',
                'action_route': '/app/practice/coding',
            }
        else:
            recommendation = {
                'outcome': 'TARGETED_REVISION_RECOMMENDED',
                'title': '📈 Positive Progress Detected',
                'summary': f'Your overall score improved by {score_delta}%, reaching {new_score}%. A 3-day targeted sprint is recommended to solidify remaining concepts.',
                'next_step': 'Keep reviewing the weak area flashcards and attempt a final practice drill.',
                'action_label': 'Launch 3-Day Focus Drill',
                'action_route': '/app/practice',
            }

        plan['status'] = 'COMPLETED' if passed_recovery else 'REVISION_NEEDED'
        plan['new_assessment_score'] = new_score
        plan['score_delta'] = score_delta
        plan['day7_comparison'] = {
            'previous_score': prev_score,
            'new_score': new_score,
            'overall_delta': f'+{score_delta}%' if score_delta > 0 else f'{score_delta}%',
            'topics': comparison_table,
            'evaluated_at': datetime.now(UTC).isoformat(),
        }
        plan['adaptive_recommendation'] = recommendation
        plan['updated_at'] = datetime.now(UTC).isoformat()

        if len(plan.get('days', [])) >= 7:
            for task in plan['days'][6].get('tasks', []):
                task['completed'] = True
            plan['days'][6]['status'] = 'completed'
            plan['days'][6]['checkpoint_completed'] = True

        db.execute(
            'UPDATE recovery_roadmaps SET status=?, new_score=?, payload=?, updated_at=? WHERE id=?',
            (plan['status'], new_score, dump(plan), plan['updated_at'], row['id']),
        )

        db.execute(
            '''INSERT INTO attempts VALUES (?,?,?,?,?,?,?,?,?,?)''',
            (
                str(uuid4()),
                user['id'],
                plan.get('failed_company', 'TCS'),
                plan.get('target_role', 'Software Developer'),
                f"round{plan.get('failed_round_number', 1)}_recovery_mock",
                2,
                new_score,
                'PASS' if passed_recovery else 'PARTIAL',
                dump({'topic_scores': payload.topic_scores, 'delta': score_delta}),
                datetime.now(UTC).isoformat(),
            ),
        )

    return {'data': plan, 'status': 200}


@router.get('/notifications')
def get_roadmap_notifications(user: dict = Depends(current_user)):
    """Retrieve scheduled and delivered reminder emails for this candidate's roadmap."""
    with connection() as db:
        rows = db.execute(
            '''SELECT id, email_type, subject, scheduled_for, sent_at, status, created_at
               FROM email_outbox WHERE user_id=? AND email_type LIKE 'RECOVERY_%'
               ORDER BY scheduled_for DESC''',
            (user['id'],),
        ).fetchall()

    return {'data': [dict(r) for r in rows], 'status': 200}
