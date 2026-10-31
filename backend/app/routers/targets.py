from datetime import UTC, datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from ..database import connection, dump, load
from ..services.company_intelligence import get_company_details, get_all_companies_with_tiers
from .deps import current_user

router = APIRouter(prefix='/api/me', tags=['student targets & skill gap'])

# =============================================================================
# SCHEMAS
# =============================================================================
class TargetSelectionIn(BaseModel):
    companies: List[str] = Field(..., min_length=1, max_length=100, description="List of company IDs")
    primary_company: Optional[str] = Field(None, description="Primary company driving readiness weights")
    onboarding_step: Optional[int] = Field(None, ge=1, le=10, description="Current onboarding step to persist")

class SkillUpdateIn(BaseModel):
    skills: List[str] = Field(..., description="Confirmed candidate technical skills")

class PrimaryCompanyIn(BaseModel):
    company: str = Field(..., min_length=1, description="Target company to designate as primary")

# Standard normalization aliases for resilient skill matching
SKILL_ALIASES = {
    # DSA cluster: All forms map to the canonical "data structures & algorithms"
    "dsa": "data structures & algorithms",
    "algorithms": "data structures & algorithms",
    "algorithm": "data structures & algorithms",
    "data structures": "data structures & algorithms",
    "data structure": "data structures & algorithms",
    "data structures & algorithms": "data structures & algorithms",
    "data structures and algorithms": "data structures & algorithms",
    "data structure & algorithm": "data structures & algorithms",
    "data structure and algorithm": "data structures & algorithms",
    "data structures and algorithm": "data structures & algorithms",
    "data structures & algorithm": "data structures & algorithms",

    # OOP cluster
    "oops": "object oriented programming",
    "oop": "object oriented programming",
    "object oriented design": "object oriented programming",
    "object-oriented design": "object oriented programming",
    "object-oriented programming": "object oriented programming",
    "object oriented programming": "object oriented programming",

    # DBMS / SQL cluster
    "dbms": "database management & sql",
    "sql": "database management & sql",
    "mysql": "database management & sql",
    "postgres": "database management & sql",
    "postgresql": "database management & sql",
    "database management": "database management & sql",
    "database management systems": "database management & sql",
    "database management & sql": "database management & sql",

    # System Design cluster
    "system design": "system design basics",
    "system design basics": "system design basics",
    "system architecture": "system design basics",
    "lld": "system design basics",
    "hld": "system design basics",

    # Core Systems cluster
    "os": "operating systems",
    "operating system": "operating systems",
    "operating systems": "operating systems",
    "cn": "computer networks",
    "networking": "computer networks",
    "networks": "computer networks",
    "computer networks": "computer networks",

    # Programming Languages & Frameworks
    "reactjs": "react",
    "react.js": "react",
    "nodejs": "node.js",
    "node": "node.js",
    "golang": "go",
    "python3": "python",
    "cpp": "c++",
    "c plus plus": "c++",
    "js": "javascript",
    "ts": "typescript",
    "dp": "dynamic programming",
}

# Company-specific evaluation weights
DEFAULT_WEIGHTS = {
    "TIER_1": {"aptitude": 0.20, "coding": 0.50, "interview": 0.30},
    "TIER_2": {"aptitude": 0.25, "coding": 0.45, "interview": 0.30},
    "TIER_3": {"aptitude": 0.45, "coding": 0.30, "interview": 0.25},
}

COMPANY_WEIGHT_OVERRIDES = {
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


def normalize_skill(skill: str) -> str:
    s = skill.strip().lower()
    return SKILL_ALIASES.get(s, s)


# =============================================================================
# ENDPOINTS
# =============================================================================

@router.post('/targets', status_code=200)
def save_target_companies(payload: TargetSelectionIn, user: dict = Depends(current_user)):
    """Save target companies for the authenticated candidate (unlimited across tiers)."""
    if len(payload.companies) == 0:
        raise HTTPException(status_code=400, detail="At least 1 target company must be selected.")

    # Deduplicate while preserving order
    clean_targets = []
    for c in payload.companies:
        cid = c.strip().lower()
        if cid and cid not in clean_targets:
            clean_targets.append(cid)

    if not clean_targets:
        clean_targets = ['amazon']

    if payload.primary_company:
        primary = payload.primary_company.strip().lower()
        if primary not in clean_targets:
            primary = clean_targets[0]
    else:
        primary = clean_targets[0]

    with connection() as db:
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if not row:
            current_profile = {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'targetRole': 'Software Engineer',
                'targetCompanies': clean_targets,
                'targetCompany': primary,
                'onboarding_step': payload.onboarding_step or 3,
                'onboarding_completed': False,
            }
            db.execute('INSERT INTO profiles VALUES (?,?)', (user['id'], dump(current_profile)))
        else:
            current_profile = load(row['payload'])
            current_profile['targetCompanies'] = clean_targets
            current_profile['targetCompany'] = primary
            if payload.onboarding_step:
                current_profile['onboarding_step'] = payload.onboarding_step
            db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(current_profile), user['id']))

    return {
        'status': 200,
        'data': {
            'targetCompanies': clean_targets,
            'primaryCompany': primary,
            'onboarding_step': current_profile.get('onboarding_step'),
            'message': f"Updated target companies: {', '.join(clean_targets).upper()}"
        }
    }


@router.post('/skills', status_code=200)
def save_confirmed_skills(payload: SkillUpdateIn, user: dict = Depends(current_user)):
    """Save confirmed/edited skill chips to candidate profile for dynamic skill-gap computation."""
    clean_skills = [s.strip() for s in payload.skills if s.strip()]
    with connection() as db:
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if not row:
            current_profile = {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'skills': clean_skills,
                'targetCompanies': ['amazon'],
                'targetCompany': 'amazon',
            }
            db.execute('INSERT INTO profiles VALUES (?,?)', (user['id'], dump(current_profile)))
        else:
            current_profile = load(row['payload'])
            current_profile['skills'] = clean_skills
            db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(current_profile), user['id']))

    return {
        'status': 200,
        'data': {
            'skills': clean_skills,
            'count': len(clean_skills),
            'message': 'Confirmed skills saved successfully to profile.'
        }
    }


@router.get('/targets', status_code=200)
def get_target_companies(user: dict = Depends(current_user)):
    """Get the candidate's chosen target companies and primary company."""
    with connection() as db:
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if not row:
            return {'status': 200, 'data': {'targetCompanies': ['amazon'], 'primaryCompany': 'amazon'}}
        
        profile = load(row['payload'])
        targets = profile.get('targetCompanies') or (['amazon'] if not profile.get('targetCompany') else [profile['targetCompany']])
        primary = profile.get('targetCompany') or (targets[0] if targets else 'amazon')

        return {
            'status': 200,
            'data': {
                'targetCompanies': targets,
                'primaryCompany': primary
            }
        }


@router.put('/primary', status_code=200)
def set_primary_company(payload: PrimaryCompanyIn, user: dict = Depends(current_user)):
    """Set the candidate's primary target company (must be one of their selected targets)."""
    cid = payload.company.strip().lower()
    if not cid:
        raise HTTPException(status_code=400, detail="Company cannot be empty.")

    with connection() as db:
        row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Profile not found. Complete onboarding first.")

        profile = load(row['payload'])
        targets = [t.strip().lower() for t in (profile.get('targetCompanies') or [])]

        if cid not in targets:
            raise HTTPException(
                status_code=400,
                detail=f"Company '{payload.company}' must be one of your selected target companies: {targets}."
            )

        profile['targetCompany'] = cid
        db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(profile), user['id']))

    return {
        'status': 200,
        'data': {
            'primary_company': cid,
            'target_companies': targets,
            'message': f"Primary company updated to {cid.upper()}."
        }
    }


@router.get('/skill-gap', status_code=200)
def get_company_skill_gap(
    company: Optional[str] = Query(None, description="Target company slug (e.g. 'amazon', 'google', 'tcs')"),
    user: dict = Depends(current_user)
):
    """
    Compares student's resume/profile skills against company blueprint required skills.
    Calculates matched, missing, gap %, and company-weighted readiness score.
    """
    with connection() as db:
        # 1. Fetch user profile
        p_row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        profile = load(p_row['payload']) if p_row else {}

        # 2. Fetch latest parsed resume skills
        r_row = db.execute('SELECT profile_patch FROM resumes WHERE user_id=? ORDER BY created_at DESC LIMIT 1', (user['id'],)).fetchone()
        resume_patch = load(r_row['profile_patch']) if r_row and r_row['profile_patch'] else {}

    # Extract candidate skills (profile confirmed skills take precedence over unedited resume patch)
    raw_candidate_skills = []
    has_resume = bool(r_row and r_row['profile_patch']) or bool(profile.get('resumeFile'))

    if 'skills' in profile and profile['skills'] is not None:
        if isinstance(profile['skills'], list):
            raw_candidate_skills = list(profile['skills'])
        elif isinstance(profile['skills'], dict):
            for cat_skills in profile['skills'].values():
                if isinstance(cat_skills, list):
                    raw_candidate_skills.extend(cat_skills)
    elif resume_patch and 'skills' in resume_patch and resume_patch['skills']:
        raw_candidate_skills.extend(resume_patch['skills'])

    # Normalize candidate skills
    normalized_candidate_skills = {normalize_skill(s): s for s in raw_candidate_skills}

    # Resolve target company
    target_company_id = (company or profile.get('targetCompany') or 'amazon').strip().lower()
    comp_details = get_company_details(target_company_id)

    if not comp_details:
        # Fallback to amazon if unknown
        target_company_id = 'amazon'
        comp_details = get_company_details('amazon')

    # Get company required skills from blueprint
    company_name = comp_details.get('name', target_company_id.title()) if comp_details else target_company_id.title()
    company_tier = comp_details.get('tier', 'TIER_1') if comp_details else 'TIER_1'
    
    blueprint_required_skills = []
    if comp_details and 'roles' in comp_details and comp_details['roles']:
        role = comp_details['roles'][0]
        blueprint_required_skills = role.get('required_skills', [])

    if not blueprint_required_skills:
        # Standard curated fallback requirements per company
        fallback_map = {
            "amazon": ["Data Structures & Algorithms", "Dynamic Programming", "Object Oriented Design", "DBMS", "System Design Basics"],
            "google": ["Data Structures & Algorithms", "Graph Theory", "Dynamic Programming", "Time Complexity", "System Design"],
            "microsoft": ["Data Structures & Algorithms", "Operating Systems", "DBMS", "C++ / Java", "System Architecture"],
            "cisco": ["Computer Networks", "Data Structures & Algorithms", "Python / C++", "Operating Systems", "REST APIs"],
            "zoho": ["C / Java Basics", "String Manipulation", "Data Structures & Algorithms", "Application Design", "Puzzles"],
            "tcs": ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "DBMS", "C / Java Basics"],
            "infosys": ["Quantitative Aptitude", "Reasoning Ability", "Verbal Ability", "Pseudocode", "Python / Java"],
        }
        blueprint_required_skills = fallback_map.get(target_company_id, ["Data Structures & Algorithms", "DBMS", "OOP", "Aptitude"])

    # Match skills against blueprint
    matched = []
    missing = []

    for req in blueprint_required_skills:
        norm_req = normalize_skill(req)
        is_matched = False

        # 1. Direct or normalized match
        for c_norm in normalized_candidate_skills.keys():
            if c_norm == norm_req:
                is_matched = True
                break
            if len(c_norm) >= 4 and len(norm_req) >= 4 and (c_norm in norm_req or norm_req in c_norm):
                is_matched = True
                break

        # 2. Multi-skill options (e.g. "C++ / Java / Python", "C / Java Basics", "Java or Python")
        # DECISION: Treated as ANY-OF (disjunction). If candidate knows at least one permitted language/tech, requirement is matched.
        if not is_matched and ('/' in req or ' or ' in req.lower()):
            delimiter = '/' if '/' in req else ' or '
            sub_reqs = [normalize_skill(part) for part in req.split(delimiter)]
            for sr in sub_reqs:
                for c_norm in normalized_candidate_skills.keys():
                    if c_norm == sr or (len(c_norm) >= 3 and len(sr) >= 3 and (c_norm in sr or sr in c_norm)):
                        is_matched = True
                        break
                if is_matched:
                    break

        if is_matched:
            matched.append(req)
        else:
            missing.append(req)

    total_req = len(blueprint_required_skills)
    match_pct = round((len(matched) / total_req * 100), 1) if total_req > 0 else 0.0
    gap_pct = round((len(missing) / total_req * 100), 1) if total_req > 0 else 0.0

    # Resolve company weights
    weights = COMPANY_WEIGHT_OVERRIDES.get(target_company_id) or DEFAULT_WEIGHTS.get(company_tier, {"aptitude": 0.25, "coding": 0.45, "interview": 0.30})

    # Retrieve student component scores (with smart baseline if fresher hasn't completed test yet)
    user_scores = profile.get('scores', {}) if isinstance(profile.get('scores'), dict) else {}
    apt_score = float(user_scores.get('aptitudeScore', 82.0))
    code_score = float(user_scores.get('codingScore', 76.0))
    int_score = float(user_scores.get('interviewScore', 72.0))

    # Apply weighted formula: readiness = W_apt * apt + W_code * code + W_int * int
    weighted_readiness = round(
        (weights['aptitude'] * apt_score) + 
        (weights['coding'] * code_score) + 
        (weights['interview'] * int_score),
        1
    )

    return {
        'status': 200,
        'data': {
            'company_id': target_company_id,
            'company_name': company_name,
            'tier': company_tier,
            'has_resume': has_resume,
            'total_candidate_skills_count': len(raw_candidate_skills),
            'matched_skills': matched,
            'missing_skills': missing,
            'matched': matched,
            'missing': missing,
            'total_required': total_req,
            'match_percent': match_pct,
            'gap_percent': gap_pct,
            'weights': weights,
            'readiness_score': weighted_readiness,
            'score_breakdown': {
                'aptitude': apt_score,
                'coding': code_score,
                'interview': int_score,
            },
            'formula': f"({weights['aptitude']} * {apt_score}) + ({weights['coding']} * {code_score}) + ({weights['interview']} * {int_score}) = {weighted_readiness}%"
        }
    }
