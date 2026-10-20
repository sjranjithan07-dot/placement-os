"""Router for AI-Powered 7-Day Placement Recovery & Multi-Company Preparation Roadmap.
Tagline: Fail. Learn. Improve. Prepare. Attempt Again.
"""
from datetime import UTC, datetime
from typing import Any
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import connection, dump, load
from ..services.recovery_roadmap import (
    DEFAULT_COMPANIES,
    generate_multi_company_recovery_plan,
    get_company_meta,
)
from .deps import current_user

router = APIRouter(prefix='/api/recovery-roadmap', tags=['placement recovery roadmap'])


class SelectCompaniesIn(BaseModel):
    companies: list[str] = Field(min_length=1, max_length=15)
    target_role: str = Field(default='Software Developer', max_length=100)


class GenerateRoadmapIn(BaseModel):
    companies: list[str] = []
    target_role: str = 'Software Developer'
    assessment_score: float = 48.0
    topic_scores: dict[str, float] = {
        'Quantitative Aptitude': 40.0,
        'Logical Reasoning': 55.0,
        'Java Programming': 35.0,
        'DBMS': 70.0,
        'Verbal Ability': 80.0,
    }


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


@router.get('/companies')
def list_supported_companies():
    """List supported companies for multi-company preparation."""
    return {'data': DEFAULT_COMPANIES, 'status': 200}


@router.post('/select-companies')
def select_companies(payload: SelectCompaniesIn, user: dict = Depends(current_user)):
    """Persist multiple target companies for the candidate."""
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        # Clear previous selections and save new
        db.execute('DELETE FROM company_selections WHERE user_id=?', (user['id'],))
        for cid in payload.companies:
            db.execute(
                'INSERT INTO company_selections VALUES (?,?,?,?,?)',
                (str(uuid4()), user['id'], cid.lower(), payload.target_role, now),
            )
        # Also update profile targetCompanies for system-wide sync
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
    """Retrieve the candidate's active 7-day multi-company recovery roadmap."""
    with connection() as db:
        row = db.execute(
            'SELECT payload FROM recovery_roadmaps WHERE user_id=? ORDER BY created_at DESC LIMIT 1',
            (user['id'],),
        ).fetchone()

        if not row:
            # Check user's selected companies or profile
            p_row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
            pdata = load(p_row['payload']) if p_row else {}
            target_companies = pdata.get('targetCompanies') or ['TCS', 'Infosys', 'Accenture', 'Cognizant']
            target_role = pdata.get('targetRole') or 'Software Developer'

            # Query real attempts from attempts table
            attempts = db.execute(
                'SELECT score, breakdown FROM attempts WHERE user_id=? ORDER BY created_at DESC LIMIT 10',
                (user['id'],)
            ).fetchall()

            if attempts:
                scores = [a['score'] for a in attempts]
                avg_score = round(sum(scores) / len(scores), 1)
                
                # Aggregate real topic scores from attempts
                real_topic_scores: dict[str, list[float]] = {}
                for a in attempts:
                    b_data = load(a['breakdown'])
                    ts = b_data.get('topic_scores', {})
                    for topic, sc in ts.items():
                        real_topic_scores.setdefault(topic, []).append(float(sc))
                
                computed_topic_scores = {
                    t: round(sum(vals) / len(vals), 1) for t, vals in real_topic_scores.items()
                }
                if not computed_topic_scores:
                    computed_topic_scores = {
                        'Quantitative Aptitude': 65.0,
                        'Logical Reasoning': 70.0,
                        'Java Programming': 60.0,
                        'DBMS': 75.0,
                        'Verbal Ability': 80.0,
                    }
                plan_score = avg_score
                is_real_data = True
            else:
                computed_topic_scores = {
                    'Quantitative Aptitude': 40.0,
                    'Logical Reasoning': 55.0,
                    'Java Programming': 35.0,
                    'DBMS': 70.0,
                    'Verbal Ability': 80.0,
                }
                plan_score = 48.0
                is_real_data = False

            plan = generate_multi_company_recovery_plan(
                user_id=user['id'],
                user_name=user.get('name', 'Student'),
                user_email=user.get('email', ''),
                selected_companies=[c.lower().replace(' ', '_') for c in target_companies],
                target_role=target_role,
                assessment_score=plan_score,
                topic_scores=computed_topic_scores,
            )
            plan['is_calibrated_from_real_attempts'] = is_real_data
            db.execute(
                '''INSERT INTO recovery_roadmaps VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)''',
                (
                    plan['id'],
                    user['id'],
                    plan['status'],
                    json_str(plan['selected_companies']),
                    plan['target_role'],
                    plan['previous_assessment_score'],
                    None,
                    json_str(plan['weak_topics']),
                    plan['start_date'],
                    plan['assessment_date'],
                    dump(plan),
                    plan['created_at'],
                    plan['updated_at'],
                ),
            )
            return {'data': plan, 'status': 200}

    return {'data': load(row['payload']), 'status': 200}


@router.post('/generate')
def generate_roadmap(payload: GenerateRoadmapIn, user: dict = Depends(current_user)):
    """Generate or regenerate an adaptive 7-day multi-company recovery roadmap after an assessment."""
    with connection() as db:
        # Check target companies
        selected = payload.companies
        if not selected:
            crows = db.execute('SELECT company_id FROM company_selections WHERE user_id=?', (user['id'],)).fetchall()
            selected = [dict(r)['company_id'] for r in crows]
        if not selected:
            selected = ['tcs', 'infosys', 'accenture', 'cognizant']

        plan = generate_multi_company_recovery_plan(
            user_id=user['id'],
            user_name=user.get('name', 'Candidate'),
            user_email=user.get('email', ''),
            selected_companies=selected,
            target_role=payload.target_role,
            assessment_score=payload.assessment_score,
            topic_scores=payload.topic_scores,
        )

        db.execute(
            '''INSERT INTO recovery_roadmaps VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)''',
            (
                plan['id'],
                user['id'],
                plan['status'],
                json_str(plan['selected_companies']),
                plan['target_role'],
                plan['previous_assessment_score'],
                None,
                json_str(plan['weak_topics']),
                plan['start_date'],
                plan['assessment_date'],
                dump(plan),
                plan['created_at'],
                plan['updated_at'],
            ),
        )

    return {'data': plan, 'status': 201}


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
                # Unlock subsequent day if all tasks completed or at least 60% completed
                completed_count = sum(1 for t in day['tasks'] if t.get('completed'))
                day['checkpoint_completed'] = completed_count == len(day['tasks'])
                break

        if not task_found:
            raise HTTPException(404, 'Task ID not found in the specified day.')

        # Calculate overall progress
        total_tasks = sum(len(d['tasks']) for d in plan['days'])
        completed_tasks = sum(sum(1 for t in d['tasks'] if t.get('completed')) for d in plan['days'])
        plan['completed_tasks_count'] = completed_tasks
        plan['total_tasks_count'] = total_tasks
        plan['progress_percent'] = round((completed_tasks / total_tasks) * 100) if total_tasks else 0
        plan['updated_at'] = datetime.now(UTC).isoformat()

        # Automatically unlock days sequentially
        for i, day in enumerate(plan['days']):
            if i == 0:
                day['status'] = 'completed' if all(t.get('completed') for t in day['tasks']) else 'active'
            else:
                prev_day = plan['days'][i - 1]
                prev_done = any(t.get('completed') for t in prev_day['tasks'])
                if all(t.get('completed') for t in day['tasks']):
                    day['status'] = 'completed'
                elif prev_done or day['status'] == 'active':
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

        # Topic-wise comparison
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

        # Mark Day 7 tasks completed
        for task in plan['days'][6]['tasks']:
            task['completed'] = True
        plan['days'][6]['status'] = 'completed'
        plan['days'][6]['checkpoint_completed'] = True

        db.execute(
            'UPDATE recovery_roadmaps SET status=?, new_score=?, payload=?, updated_at=? WHERE id=?',
            (plan['status'], new_score, dump(plan), plan['updated_at'], row['id']),
        )

        # Log into attempts table
        db.execute(
            '''INSERT INTO attempts VALUES (?,?,?,?,?,?,?,?,?,?)''',
            (
                str(uuid4()),
                user['id'],
                plan['selected_company_ids'][0] if plan.get('selected_company_ids') else 'multi_company',
                plan.get('target_role', 'Software Developer'),
                'round1_recovery_mock',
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


def json_str(obj: Any) -> str:
    import json
    return json.dumps(obj)
