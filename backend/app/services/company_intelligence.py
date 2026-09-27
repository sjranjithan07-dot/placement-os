from datetime import date
from ..data.companies import COMPANIES

def all_companies() -> list[dict]: return COMPANIES
def company(company_id: str) -> dict | None: return next((item for item in COMPANIES if item['id'] == company_id), None)
def role(blueprint: dict, role_id: str) -> dict | None: return next((item for item in blueprint['roles'] if item['id'] == role_id), None)
def confidence(evidence_count: int, source_type: str, year: int, role_relevance: float = 1) -> dict:
    # Explainable, bounded evidence score. Candidate reports are never represented as policy.
    source_weight = {'official': 1, 'candidate_reported': .72, 'ai_generated': .1}.get(source_type, .1)
    recency = max(.25, 1 - max(0, date.today().year - year) * .12)
    score = round(min(100, (min(evidence_count, 25) / 25 * 55 + source_weight * 25 + recency * 12 + role_relevance * 8)))
    return {'score': score, 'label': 'high' if score >= 75 else 'medium' if score >= 50 else 'low', 'factors': {'independent_reports': evidence_count, 'source_reliability': source_weight, 'recency_weight': recency, 'role_relevance': role_relevance}}
