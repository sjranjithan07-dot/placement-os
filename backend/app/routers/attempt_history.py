from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Any, Dict, List, Optional
from ..routers.deps import get_current_user
from ..services.attempt_history import (
    record_assessment_attempt,
    get_user_company_summary,
    get_company_attempts_history,
    get_revision_queue,
    get_company_skill_gap_analysis
)

router = APIRouter(prefix='/api/history', tags=['company attempt history'])


class AnswerItem(BaseModel):
    question_id: str
    topic: str = "General"
    question_text: str
    user_answer: Optional[str] = ""
    correct_answer: Optional[str] = ""
    is_correct: bool = False
    score_awarded: float = 0.0
    feedback: Optional[str] = ""


class SubmitAttemptRequest(BaseModel):
    company_id: str
    job_role_id: str = "default_role"
    assessment_type: str = "TECHNICAL_ASSESSMENT"
    assessment_title: str = "Technical Assessment"
    score: float = Field(..., ge=0.0, le=100.0)
    max_score: float = 100.0
    duration_seconds: int = 1800
    answers: Optional[List[AnswerItem]] = None
    topic_breakdown: Optional[Dict[str, float]] = None
    weak_topics: Optional[List[str]] = None
    strengths: Optional[List[str]] = None
    ai_feedback: Optional[str] = None


@router.get('/company-summary')
def get_company_summary(user: dict = Depends(get_current_user)):
    """Returns company-wise attempt count, best score, latest score, and progress status."""
    summary = get_user_company_summary(user["id"])
    return {
        "status": 200,
        "data": {
            "companies": summary,
            "total_companies_tracked": len(summary),
            "user_id": user["id"]
        }
    }


@router.get('/all-attempts')
def get_all_user_attempts(user: dict = Depends(get_current_user)):
    """Returns all verified assessment attempts completed by the student, combining session evaluations and recovery records."""
    from ..database import connection, load
    results = []
    with connection() as db:
        # 1. Fetch interview_sessions with evaluation_reports
        rows = db.execute(
            """
            SELECT s.id, s.company_id, s.job_role_id, s.assessment_type, s.assessment_title,
                   s.attempt_number, s.score, s.max_score, s.accuracy, s.duration_seconds,
                   s.status, s.started_at, s.completed_at,
                   e.topic_breakdown, e.weak_topics, e.strengths, e.ai_feedback, e.delta_from_previous
            FROM interview_sessions s
            LEFT JOIN evaluation_reports e ON e.session_id = s.id
            WHERE s.user_id = ?
            ORDER BY s.completed_at DESC
            """,
            (user["id"],)
        ).fetchall()
        for r in rows:
            tb = load(r["topic_breakdown"]) if r["topic_breakdown"] else {}
            wt = load(r["weak_topics"]) if r["weak_topics"] else []
            st = load(r["strengths"]) if r["strengths"] else []
            comp = (r["company_id"] or "TCS").capitalize()
            score = round(float(r["score"] or 0))
            is_passed = score >= 70
            results.append({
                "id": r["id"],
                "company": comp,
                "tier": "Tier 1 Recruiter" if comp.lower() in ("google", "microsoft", "amazon", "adobe", "oracle") else "Tier 2 Recruiter",
                "roundNumber": 1 if "round-1" in (r["assessment_title"] or "").lower() or "aptitude" in (r["assessment_type"] or "").lower() else (2 if "round-2" in (r["assessment_title"] or "").lower() or "code" in (r["assessment_type"] or "").lower() else 3),
                "roundTitle": r["assessment_title"] or f"{comp} Assessment",
                "score": score,
                "passingBenchmark": 70,
                "status": "PASSED" if is_passed else "RECOVERY_ACTIVE",
                "date": (r["completed_at"] or r["started_at"] or "").split("T")[0] or "Recent",
                "timeSpentMinutes": max(1, round((r["duration_seconds"] or 1800) / 60)),
                "topicScores": [{"topic": k, "score": round(v), "benchmark": 70, "status": "Mastered" if v >= 80 else ("Passed" if v >= 70 else "Weak Area")} for k, v in tb.items()] if tb else [
                    {"topic": "Diagnostic Assessment", "score": score, "benchmark": 70, "status": "Mastered" if score >= 80 else ("Passed" if is_passed else "Weak Area")}
                ],
                "keyStrengths": st if st else ["Assessment completed and verified."],
                "weakAreas": wt if wt else ([] if is_passed else ["Foundational speed and accuracy"]),
                "recommendation": r["ai_feedback"] or ("Cleared qualification cutoff!" if is_passed else "7-Day Recovery Roadmap available for this attempt.")
            })

        # 2. Fetch recovery_roadmaps if not already represented
        rec_rows = db.execute(
            """
            SELECT id, failed_company, failed_round, failed_round_number, previous_score, status, created_at, payload
            FROM recovery_roadmaps
            WHERE user_id = ?
            ORDER BY created_at DESC
            """,
            (user["id"],)
        ).fetchall()
        for rr in rec_rows:
            plan = load(rr["payload"]) if rr["payload"] else {}
            if not any(x["id"] == rr["id"] for x in results):
                comp = (rr["failed_company"] or plan.get("failed_company") or "TCS").capitalize()
                score = round(float(rr["previous_score"] or 45))
                is_passed = score >= 70
                results.append({
                    "id": rr["id"],
                    "company": comp,
                    "tier": "Tier 1 Recruiter" if comp.lower() in ("google", "microsoft", "amazon", "adobe", "oracle") else "Tier 2 Recruiter",
                    "roundNumber": rr["failed_round_number"] or 1,
                    "roundTitle": rr["failed_round"] or plan.get("failed_round") or f"{comp} Round {rr['failed_round_number'] or 1} Assessment",
                    "score": score,
                    "passingBenchmark": 70,
                    "status": "PASSED" if is_passed else "RECOVERY_ACTIVE",
                    "date": (rr["created_at"] or "").split("T")[0] or "Recent",
                    "timeSpentMinutes": 50,
                    "topicScores": [{"topic": ts.get("topic", "Topic"), "score": round(ts.get("score", score)), "benchmark": 70, "status": "Mastered" if ts.get("score", 0) >= 80 else ("Passed" if ts.get("score", 0) >= 70 else "Weak Area")} for ts in plan.get("previous_topic_scores", [])] or [
                        {"topic": "Diagnostic Round", "score": score, "benchmark": 70, "status": "Weak Area"}
                    ],
                    "keyStrengths": ["Real assessment failure recorded for recovery"],
                    "weakAreas": plan.get("weak_topics", ["Core topic reinforcement"]),
                    "recommendation": f"AI 7-Day Precision Recovery Sprint generated for {comp}."
                })

    return {"status": 200, "data": results}


@router.get('/revision-queue')
def get_user_revision_queue(
    company_id: Optional[str] = Query(None),
    user: dict = Depends(get_current_user)
):
    """Returns Smart Revision Queue: all past incorrect questions across attempts for targeted drilling."""
    data = get_revision_queue(user["id"], company_id)
    return {
        "status": 200,
        "data": data
    }


@router.get('/{company_id}/skill-gap')
def get_company_skill_gap(
    company_id: str,
    user: dict = Depends(get_current_user)
):
    """Returns transparent company readiness and skill gap analysis computed from real assessment history."""
    data = get_company_skill_gap_analysis(user["id"], company_id)
    return {
        "status": 200,
        "data": data
    }


@router.get('/{company_id}/attempts')
def get_company_attempts(
    company_id: str,
    assessment_type: Optional[str] = Query(None),
    user: dict = Depends(get_current_user)
):
    """Returns complete attempt history, score progression, and question review for a specific company."""
    history = get_company_attempts_history(user["id"], company_id, assessment_type)
    return {
        "status": 200,
        "data": history
    }


@router.post('/submit-attempt')
def submit_attempt(
    req: SubmitAttemptRequest,
    user: dict = Depends(get_current_user)
):
    """Submits assessment answers, saves permanent session attempt, and updates the best score."""
    answers_dicts = [a.model_dump() for a in req.answers] if req.answers else []
    result = record_assessment_attempt(
        user_id=user["id"],
        company_id=req.company_id,
        job_role_id=req.job_role_id,
        assessment_type=req.assessment_type,
        assessment_title=req.assessment_title,
        score=req.score,
        max_score=req.max_score,
        duration_seconds=req.duration_seconds,
        answers=answers_dicts,
        topic_breakdown=req.topic_breakdown,
        weak_topics=req.weak_topics,
        strengths=req.strengths,
        ai_feedback=req.ai_feedback
    )
    return {
        "status": 200,
        "data": result,
        "message": f"Attempt #{result['attempt_number']} recorded successfully for {req.company_id.upper()}."
    }
