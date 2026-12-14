import os
from pathlib import Path
from dataclasses import dataclass
from dotenv import load_dotenv

# Always resolve relative to this file: backend/app/core/config.py → backend/
_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent

# Keep a deliberate process override (used by backend/run_local.py) instead of
# allowing a future production DATABASE_URL in backend/.env to break local use.
load_dotenv(_BACKEND_DIR / '.env', override=False)

@dataclass(frozen=True)
class Settings:
    secret: str = os.getenv('APP_SECRET', 'development-only-change-before-deploying')
    supabase_jwt_secret: str | None = os.getenv('SUPABASE_JWT_SECRET')
    supabase_url: str = os.getenv('SUPABASE_URL', '')
    supabase_publishable_key: str = os.getenv('SUPABASE_PUBLISHABLE_KEY', '')
    database_url: str = os.getenv('DATABASE_URL', '')
    # Absolute path to the SQLite DB inside backend/
    database_path: str = os.getenv('DATABASE_PATH') or str(_BACKEND_DIR / 'placementai.db')
    redis_url: str | None = os.getenv('REDIS_URL')
    require_redis_rate_limit: bool = os.getenv('REQUIRE_REDIS_RATE_LIMIT', 'false').lower() == 'true'
    api_rate_limit_per_minute: int = int(os.getenv('API_RATE_LIMIT_PER_MINUTE', '120'))
    allowed_origins: tuple[str, ...] = tuple(
        origin.strip().rstrip('/')
        for origin in os.getenv('ALLOWED_ORIGINS', 'http://localhost:5173').split(',')
        if origin.strip()
    )
    max_resume_bytes: int = int(os.getenv('MAX_RESUME_BYTES', '5242880'))
    max_interview_audio_bytes: int = int(os.getenv('MAX_INTERVIEW_AUDIO_BYTES', '10485760'))
    groq_api_key: str | None = os.getenv('GROQ_API_KEY')
    groq_model: str = os.getenv('GROQ_MODEL', 'llama-3.1-8b-instant')
    gemini_api_key: str | None = os.getenv('GEMINI_API_KEY')
    gemini_model: str = os.getenv('GEMINI_MODEL', 'gemini-flash-lite-latest')
    ollama_url: str = os.getenv('OLLAMA_URL', 'http://127.0.0.1:11434/api/chat')
    ollama_model: str = os.getenv('OLLAMA_MODEL', 'placementos-assistant')
    ai_daily_request_limit: int = int(os.getenv('AI_DAILY_REQUEST_LIMIT', '10'))
    frontend_url: str = os.getenv('FRONTEND_URL', 'http://127.0.0.1:5173')
    google_client_id: str | None = os.getenv('GOOGLE_CLIENT_ID')
    google_client_secret: str | None = os.getenv('GOOGLE_CLIENT_SECRET')
    google_redirect_uri: str = os.getenv('GOOGLE_REDIRECT_URI', 'http://127.0.0.1:8000/api/auth/google/callback')
    smtp_host: str | None = os.getenv('SMTP_HOST')
    smtp_port: int = int(os.getenv('SMTP_PORT', '587'))
    smtp_username: str | None = os.getenv('SMTP_USERNAME')
    smtp_password: str | None = os.getenv('SMTP_PASSWORD')
    smtp_from: str = os.getenv('SMTP_FROM', 'noreply@placementos.dev')
    resend_api_key: str | None = os.getenv('RESEND_API_KEY')
    brevo_api_key: str | None = os.getenv('BREVO_API_KEY')
    sendgrid_api_key: str | None = os.getenv('SENDGRID_API_KEY')
    email_from: str = os.getenv('EMAIL_FROM') or os.getenv('SMTP_FROM') or 'noreply@placementos.dev'
    password_reset_ttl_minutes: int = int(os.getenv('PASSWORD_RESET_TTL_MINUTES', '30'))
    admin_emails: tuple[str, ...] = tuple(
        dict.fromkeys(
            [item.strip().lower() for item in os.getenv('ADMIN_EMAILS', '').split(',') if item.strip()]
        ).keys()
    )
    trusted_proxies: tuple[str, ...] = tuple(
        dict.fromkeys(
            [item.strip().lower() for item in os.getenv('TRUSTED_PROXIES', '127.0.0.1,::1,localhost').split(',') if item.strip()]
        ).keys()
    )
    trust_all_proxies: bool = os.getenv('TRUST_ALL_PROXIES', 'false').lower() in ('true', '1')

settings = Settings()
