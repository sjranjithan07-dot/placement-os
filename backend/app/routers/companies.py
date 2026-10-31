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
def list_companies(
    tier: Optional[str] = Query(None, description="Filter by company tier (TIER_1, TIER_2, TIER_3)"),
    company_type: Optional[str] = Query(None, description="Filter by company type (Product, Service, GCC / Finance, Startup, Other)"),
    confidence: Optional[str] = Query(None, description="Filter by blueprint confidence (High, Medium, Low)"),
    research_status: Optional[str] = Query(None, description="Filter by research status (Verified, Partially researched, Needs verification)"),
    search: Optional[str] = Query(None, description="Case-insensitive search in company name, description, or roles")
):
    companies = get_all_companies_with_tiers()

    # Apply filters
    if tier:
        clean_tier = tier.strip().upper()
        if not clean_tier.startswith('TIER_') and clean_tier in ['1', '2', '3']:
            clean_tier = f"TIER_{clean_tier}"
        companies = [c for c in companies if c.get('tier', '').upper() == clean_tier]

    if company_type:
        clean_type = company_type.strip().lower()
        companies = [c for c in companies if c.get('company_type', '').lower() == clean_type]

    if confidence:
        clean_conf = confidence.strip().lower()
        companies = [c for c in companies if c.get('blueprint_confidence', '').lower() == clean_conf]

    if research_status:
        clean_st = research_status.strip().lower()
        companies = [c for c in companies if c.get('research_status', '').lower() == clean_st]

    if search:
        q = search.strip().lower()
        filtered = []
        for c in companies:
            c_name = c.get('name', '').lower()
            c_desc = c.get('description', '').lower()
            role_names = " ".join([r.get('role_name', '') or r.get('name', '') for r in c.get('roles', [])]).lower()
            if q in c_name or q in c_desc or q in role_names:
                filtered.append(c)
        companies = filtered

    return {'data': companies, 'total': len(companies), 'status': 200}


@router.get('/tiers')
def get_company_tiers():
    companies = get_all_companies_with_tiers()
    
    tier_1 = [c for c in companies if c['tier'] == 'TIER_1']
    tier_2 = [c for c in companies if c['tier'] == 'TIER_2']
    tier_3 = [c for c in companies if c['tier'] == 'TIER_3']

    type_counts = {}
    for c in companies:
        ct = c.get('company_type', 'Product')
        type_counts[ct] = type_counts.get(ct, 0) + 1

    return {
        'status': 200,
        'data': {
            'tiers': {
                'TIER_1': {
                    'tier_key': 'TIER_1',
                    'title': 'Tier 1 — Elite Global Product & Technology Companies',
                    'goal': 'Advanced algorithmic problem-solving, clean architecture, time/space proofs, and role-specific system design.',
                    'badge': '🥇 Tier 1',
                    'focus': 'Advanced DSA, Dynamic Programming, Graphs, Concurrency, Machine Coding, Core Systems',
                    'platform_modules': [
                        'Advanced Algorithmic Practice',
                        'System Design & Microservices',
                        'Technical Mock Interviews',
                        'Project Architecture Deep-Dive',
                        'Concurrency & Memory Models',
                        'Executive Culture & Leadership'
                    ],
                    'companies': tier_1
                },
                'TIER_2': {
                    'tier_key': 'TIER_2',
                    'title': 'Tier 2 — Product Companies & Technology Businesses',
                    'goal': 'Solid programming fundamentals, clean code, machine coding, and transactional system knowledge.',
                    'badge': '🥈 Tier 2',
                    'focus': 'Intermediate-to-advanced DSA, Java/Go/Python, Low Level Design, DBMS Indexing & Transactions, Core CS',
                    'platform_modules': [
                        'Data Structures & Algorithms',
                        'Machine Coding & Clean Code',
                        'Relational Databases & SQL Optimization',
                        'REST API Architecture',
                        'Techno-Managerial Mock Interviews',
                        'Company-Specific Technical Practice'
                    ],
                    'companies': tier_2
                },
                'TIER_3': {
                    'tier_key': 'TIER_3',
                    'title': 'Tier 3 — IT Services & Mainstream Fresher Hiring',
                    'goal': 'Build strong foundational aptitude, reasoning, core programming, and communication proficiency.',
                    'badge': '🥉 Tier 3',
                    'focus': 'Quantitative aptitude, logical reasoning, verbal ability, programming basics (C/Java/Python), pseudocode',
                    'platform_modules': [
                        'Quantitative Aptitude & Logic',
                        'Verbal & Business Communication',
                        'Foundation Programming & Pseudocode',
                        'Core CS Basics (OOP, DBMS, OS)',
                        'Company National Qualifier Tests (NQT, InfyTQ, Exceller)',
                        'Entry-Level Technical & HR Mocks'
                    ],
                    'companies': tier_3
                }
            },
            'summary': {
                'total_companies': len(companies),
                'tier_1_count': len(tier_1),
                'tier_2_count': len(tier_2),
                'tier_3_count': len(tier_3),
                'company_type_breakdown': type_counts,
                'verified_date': '2026-10-20'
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
