from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException, Request
from .routers.deps import authenticated_caller_or_service
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .database import init_db
from .routers import admin, ai_interview, attempt_history, auth, code_profiles, coding_engine, companies, dashboard, journeys, local_ai, notifications, practice, questions, recovery_roadmap, resume, suggestions, targets, vision
from .services.rate_limit import enforce_request_limit, extract_client_ip

@asynccontextmanager
async def lifespan(_:FastAPI):
    import os
    insecure_defaults = {
        'development-only-change-before-deploying',
        'default-dev-secret',
        'secret',
        'admin',
        'changeme',
        ''
    }
    env = os.getenv('ENV', os.getenv('NODE_ENV', 'development')).lower()
    if env in ('production', 'prod'):
        if not settings.secret or settings.secret in insecure_defaults or len(settings.secret) < 32:
            raise RuntimeError(
                "CRITICAL SECURITY CONFIGURATION ERROR: In production mode, APP_SECRET must be set to a cryptographically strong random secret (minimum 32 characters). Refusing to start with insecure or predictable default."
            )
        if not settings.admin_emails:
            raise RuntimeError(
                "CRITICAL SECURITY CONFIGURATION ERROR: In production mode, ADMIN_EMAILS must be explicitly set with at least one authorized administrator email."
            )
    init_db()
    try:
        from .services.company_intelligence import seed_company_intelligence_data
        seed_company_intelligence_data()
    except Exception as e:
        print("Seed error:", e)
    yield

app=FastAPI(title='PlacementAI API',version='0.1.0',description='Evidence-aware, adaptive company-specific placement readiness API.',lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.allowed_origins),
    allow_credentials=True,
    allow_methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allow_headers=['Authorization', 'Content-Type'],
)

@app.middleware('http')
async def api_rate_limit(request: Request, call_next):
    if request.url.path.startswith('/api/') and request.url.path != '/api/health' and request.method != 'OPTIONS':
        client = extract_client_ip(request)
        try:
            enforce_request_limit(client)
        except HTTPException as error:
            return JSONResponse({'data': {'error': {'message': error.detail}}, 'status': error.status_code}, status_code=error.status_code)
    return await call_next(request)
app.include_router(auth.router); app.include_router(auth.onboarding_router); app.include_router(auth.profile_router); app.include_router(companies.router); app.include_router(journeys.router); app.include_router(resume.router); app.include_router(practice.router)
app.include_router(dashboard.router)
app.include_router(local_ai.router)
app.include_router(ai_interview.router)
app.include_router(notifications.router)
app.include_router(suggestions.router)
app.include_router(admin.router)
app.include_router(questions.router)
app.include_router(coding_engine.router)
app.include_router(vision.router)
app.include_router(recovery_roadmap.router)
app.include_router(attempt_history.router)
app.include_router(targets.router)
app.include_router(code_profiles.router)

@app.get('/health', tags=['system'])
@app.get('/api/health', tags=['system'])
def health():
    return {'data': {'service': 'placementai-fastapi', 'status': 'ok'}, 'status': 200}

@app.post('/api/institutional/notifications/task-completion-email', tags=['notifications'])
def institutional_task_completion_email(
    payload: notifications.TaskCompletionEmailIn,
    caller: dict = Depends(authenticated_caller_or_service)
):
    if caller.get('role') not in ('internal_service', 'admin'):
        user_email = caller.get('email', '').strip().lower()
        if payload.userEmail and payload.userEmail.strip().lower() != user_email:
            raise HTTPException(403, 'Cannot dispatch notification emails for other candidate accounts')
    return notifications.handle_task_completion_email(payload, caller=caller)

@app.post('/api/institutional/notifications/welcome-email', tags=['notifications'])
def institutional_welcome_email(
    payload: dict,
    caller: dict = Depends(authenticated_caller_or_service)
):
    if caller.get('role') not in ('internal_service', 'admin'):
        user_email = caller.get('email', '').strip().lower()
        target_email = (payload.get('userEmail') or '').strip().lower()
        if target_email and target_email != user_email:
            raise HTTPException(403, 'Cannot dispatch notification emails for other candidate accounts')
    from .services.welcome_email import send_welcome_email
    target_uid = caller.get('id') if caller.get('role') != 'internal_service' else payload.get('userId', '')
    target_name = payload.get('userName') or caller.get('name', 'Candidate')
    target_email = caller.get('email') if caller.get('role') != 'internal_service' else payload.get('userEmail', '')
    return send_welcome_email(target_uid, target_name, target_email)

