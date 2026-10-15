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
