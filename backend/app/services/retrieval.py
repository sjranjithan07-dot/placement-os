"""Small evidence retriever used before local LLM calls (MVP RAG without a vector DB)."""
from datetime import UTC, datetime

from ..database import connection


def recency_weight(year: int) -> float:
    current = datetime.now(UTC).year
    age = max(0, current - year)
    return max(0.25, 1 - age * 0.15)


def confidence_label(score: float) -> str:
    return 'HIGH' if score >= 0.75 else 'MEDIUM' if score >= 0.45 else 'LOW'


def relevant_reports(company_id: str, role_id: str, round_name: str, limit: int = 8) -> list[dict]:
    with connection() as db:
        rows = db.execute('SELECT company_id, role_id, year, round_name, topic, subtopic, question_type, difficulty, source, source_type, evidence_count, confidence_score, last_verified, notes FROM historical_reports WHERE company_id=? AND role_id=? ORDER BY year DESC, confidence_score DESC, evidence_count DESC LIMIT 40', (company_id, role_id)).fetchall()
    ranked = []
    for row in rows:
        report = dict(row)
        round_match = 1.0 if report['round_name'].strip().lower() == round_name.strip().lower() else 0.5
        score = round(report['confidence_score'] * recency_weight(report['year']) * round_match, 3)
        ranked.append({**report, 'retrieval_score': score, 'confidence': confidence_label(score)})
    return sorted(ranked, key=lambda item: item['retrieval_score'], reverse=True)[:limit]
