from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from ..services.company_intelligence import (
    get_all_companies_with_tiers,
    get_company_details,
    seed_company_intelligence_data
)
from ..database import connection, load
from ..services.retrieval import relevant_reports

router = APIRouter(prefix='/api/companies', tags=['company intelligence'])


def all_companies():
    return get_all_companies_with_tiers()


def company(company_id: str):
    return get_company_details(company_id)


def confidence(evidence_count: int, source_type: str, year: int, role_relevance: float = 1) -> dict:
    source_weight = {'official': 1.0, 'candidate_reported': 0.72, 'ai_generated': 0.1}.get(source_type, 0.1)
    recency = max(0.25, 1.0 - max(0, 2026 - year) * 0.12)
    score = round(min(100, (min(evidence_count, 25) / 25 * 55 + source_weight * 25 + recency * 12 + role_relevance * 8)))
    return {
        'score': score,
        'label': 'high' if score >= 75 else 'medium' if score >= 50 else 'low',
        'factors': {
            'independent_reports': evidence_count,
            'source_reliability': source_weight,
            'recency_weight': recency,
            'role_relevance': role_relevance
        }
    }


@router.get('')
def list_companies():
    companies = get_all_companies_with_tiers()
    return {'data': companies, 'status': 200}


@router.get('/tiers')
def get_company_tiers():
    companies = get_all_companies_with_tiers()
    
    tier_1 = [c for c in companies if c['tier'] == 'TIER_1']
    tier_2 = [c for c in companies if c['tier'] == 'TIER_2']
    tier_3 = [c for c in companies if c['tier'] == 'TIER_3']

    return {
        'status': 200,
        'data': {
            'tiers': {
                'TIER_1': {
                    'tier_key': 'TIER_1',
                    'title': 'Tier 1 — Highly Competitive Companies',
                    'goal': 'Advanced technical preparation + problem-solving skills.',
                    'badge': '🥇 Tier 1',
                    'focus': 'Advanced DSA, algorithms, problem-solving, role-specific system design',
                    'platform_modules': [
                        'Advanced DSA practice',
                        'Coding assessments',
                        'Technical mock interviews',
                        'Project deep-dive questions',
                        'Role-specific system design',
                        'Advanced problem-solving roadmap'
                    ],
                    'companies': tier_1
                },
                'TIER_2': {
                    'tier_key': 'TIER_2',
                    'title': 'Tier 2 — Strong IT and Product/Service Companies',
                    'goal': 'Strong programming fundamentals + technical interview preparation.',
                    'badge': '🥈 Tier 2',
                    'focus': 'Easy-to-medium DSA, Java/C/Python programming, Aptitude & logical reasoning, OOP, DBMS, OS, Networks',
                    'platform_modules': [
                        'Easy-to-medium DSA',
                        'Java/C/Python programming',
                        'Aptitude and logical reasoning',
                        'OOP, DBMS, OS, and computer networks',
                        'HR and technical mock interviews',
                        'Company- and role-specific practice'
                    ],
                    'companies': tier_2
                },
                'TIER_3': {
                    'tier_key': 'TIER_3',
                    'title': 'Tier 3 — Entry-Level and Foundation-Focused Opportunities',
                    'goal': 'Build fundamentals and prepare for entry-level hiring assessments.',
                    'badge': '🥉 Tier 3',
                    'focus': 'Programming fundamentals, basic-to-medium coding, Aptitude and reasoning, verbal ability, core CS',
                    'platform_modules': [
                        'Programming fundamentals',
                        'Basic-to-medium coding questions',
                        'Aptitude and reasoning',
                        'Verbal ability',
                        'Core CS fundamentals',
                        'Beginner-friendly mock interviews'
                    ],
                    'companies': tier_3
                }
            },
            'summary': {
                'total_companies': len(companies),
                'tier_1_count': len(tier_1),
                'tier_2_count': len(tier_2),
                'tier_3_count': len(tier_3),
                'verified_date': '2026-10-15'
            }
        }
    }


@router.get('/{company_id}/details')
def get_details(company_id: str):
    comp = get_company_details(company_id)
    if not comp:
        raise HTTPException(status_code=404, detail=f"Company '{company_id}' not found")
    return {'data': comp, 'status': 200}


@router.get('/{company_id}/blueprint')
def blueprint(company_id: str):
    result = get_company_details(company_id)
    if not result:
        raise HTTPException(status_code=404, detail=f"Company '{company_id}' not found")
    return {'data': result, 'status': 200}


@router.get('/{company_id}/{role_id}/historical-reports')
def reports(company_id: str, role_id: str, round_name: str = ''):
    result = get_company_details(company_id)
    if not result:
        raise HTTPException(status_code=404, detail='Company not found')
    return {'data': relevant_reports(company_id, role_id, round_name), 'status': 200}


@router.get('/evidence/confidence')
def evidence_confidence(evidence_count: int, source_type: str, year: int, role_relevance: float = 1):
    return {'data': confidence(evidence_count, source_type, year, role_relevance), 'status': 200}


@router.get('/questions')
def get_questions(
    company_id: Optional[str] = None,
    question_source: Optional[str] = None,
    difficulty: Optional[str] = None,
    topic: Optional[str] = None
):
    with connection() as db:
        query = "SELECT * FROM interview_questions WHERE 1=1"
        params = []
        if company_id:
            query += " AND company_id = ?"
            params.append(company_id)
        if question_source:
            query += " AND question_source = ?"
            params.append(question_source)
        if difficulty:
            query += " AND difficulty = ?"
            params.append(difficulty)
        if topic:
            query += " AND topic LIKE ?"
            params.append(f"%{topic}%")
        
        query += " ORDER BY created_at DESC"
        rows = db.execute(query, tuple(params)).fetchall()

        results = []
        for r in rows:
            opts = None
            if r["options"]:
                try:
                    opts = load(r["options"])
                except Exception:
                    opts = None
            results.append({
                "id": r["id"],
                "company_id": r["company_id"],
                "job_role_id": r["job_role_id"],
                "topic": r["topic"],
                "question": r["question"],
                "question_source": r["question_source"],
                "difficulty": r["difficulty"],
                "options": opts,
                "correct_answer": r["correct_answer"],
                "explanation": r["explanation"]
            })
        return {'data': results, 'total': len(results), 'status': 200}
