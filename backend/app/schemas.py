from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field

class RegisterIn(BaseModel): name: str = Field(min_length=2, max_length=100); email: str = Field(pattern=r'^\S+@\S+\.\S+$'); password: str = Field(min_length=8, max_length=128)
class LoginIn(BaseModel): email: str = Field(pattern=r'^\S+@\S+\.\S+$'); password: str
class ForgotPasswordIn(BaseModel): email: str = Field(pattern=r'^\S+@\S+\.\S+$')
class ResetPasswordIn(BaseModel): token: str = Field(min_length=32, max_length=256); password: str = Field(min_length=8, max_length=128)
class AdminKeyLoginIn(BaseModel): admin_key: str = Field(min_length=1, max_length=128)
class SupabaseSyncIn(BaseModel): access_token: str = Field(min_length=10)
class AuthOut(BaseModel): user: dict; token: str
class ProfileUpdate(BaseModel):
    name: str | None = Field(None, max_length=100)
    email: str | None = None
    phone: str | None = Field(None, max_length=25)
    college: str | None = Field(None, max_length=150)
    department: str | None = Field(None, max_length=100)
    studyYear: str | None = Field(None, max_length=50)
    degree: str | None = Field(None, max_length=150)
    branch: str | None = Field(None, max_length=100)
    graduationYear: str | None = Field(None, max_length=10)
    cgpa: str | None = Field(None, max_length=10)
    careerGoal: str | None = Field(None, max_length=100)
    targetRole: str | None = Field(None, max_length=100)
    targetCompany: str | None = Field(None, max_length=100)
    targetCompanies: list[str] | None = None
    targetTier: str | None = None
    preferredLanguage: str | None = Field(None, max_length=50)
    skills: list[str] | None = None
    experienceLevel: str | None = Field(None, max_length=50)
    projectName: str | None = Field(None, max_length=150)
    projectDesc: str | None = Field(None, max_length=1500)
    projectTech: str | None = Field(None, max_length=200)
    githubRepo: str | None = Field(None, max_length=250)
    resumeFile: str | None = None
    interviewType: str | None = Field(None, max_length=100)
    difficultyLevel: str | None = Field(None, max_length=50)
    dailyPrepTime: str | None = Field(None, max_length=50)
    mainGoal: str | None = Field(None, max_length=150)
    plan: str | None = None
    onboarding_step: int | None = Field(None, ge=1, le=10)
    onboarding_completed: bool | None = None
    onboardingCompleted: bool | None = None
    github: str | None = None
    leetcode: str | None = None
    linkedin: str | None = None
    codeforces: str | None = None
    education: list[dict] | None = None
    projects: list[dict] | None = None
class StartJourneyIn(BaseModel): company_id: str; role_id: str
class AssessmentSubmitIn(BaseModel): company_id: str; role_id: str; round_id: str; score: float = Field(ge=0, le=100); topic_scores: dict[str, float] = {}; time_seconds: int = Field(ge=0, default=0)
class QuestionSetIn(BaseModel): company_id: str; role_id: str; round_id: str; count: int = Field(default=5, ge=1, le=20)
class QuestionAnswerIn(BaseModel): question_id: str; selected_index: int = Field(ge=0, le=10)
class QuestionGradeIn(BaseModel): company_id: str; role_id: str; round_id: str; answers: list[QuestionAnswerIn]; time_seconds: int = Field(ge=0, default=0)
class InterviewAnswerIn(BaseModel): company_id: str; role_id: str; round_id: str; question_id: str; answer_text: str = Field(min_length=1, max_length=12000)
class CodingSubmitIn(BaseModel): company_id: str; role_id: str; round_id: str; problem_id: str; language: Literal['python','javascript','typescript','java','cpp']; code: str = Field(min_length=1, max_length=100000)
class HistoricalReportIn(BaseModel): company_id: str; role_id: str; year: int = Field(ge=2015); round_name: str; topic: str; subtopic: str; question_type: str; difficulty: str; source: str; source_type: Literal['official','candidate_reported','ai_generated']; evidence_count: int = Field(ge=0); last_verified: datetime; notes: str = ''
