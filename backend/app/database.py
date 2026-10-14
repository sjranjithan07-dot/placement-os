import json
import re
import sqlite3
from contextlib import contextmanager
from typing import Any
from .core.config import settings


class Row(dict):
    """Dictionary row with SQLite-style positional indexing for existing queries."""

    def __getitem__(self, key: str | int) -> Any:
        return list(self.values())[key] if isinstance(key, int) else super().__getitem__(key)


class PostgresCursor:
    def __init__(self, cursor: Any):
        self._cursor = cursor

    def fetchone(self) -> Row | None:
        row = self._cursor.fetchone()
        return Row(row) if row is not None else None

    def fetchall(self) -> list[Row]:
        return [Row(row) for row in self._cursor.fetchall()]


class PostgresConnection:
    def __init__(self, connection: Any):
        self._connection = connection

    def execute(self, query: str, params: Any = None) -> PostgresCursor:
        query = re.sub(r'(?<!:):([A-Za-z_]\w*)', r'%(\1)s', query)
        # SQLite's INSERT OR IGNORE syntax is used for idempotent question
        # exposure writes. PostgreSQL expresses the same intent with ON CONFLICT.
        if re.match(r'^\s*INSERT\s+OR\s+IGNORE\s+INTO\s+', query, flags=re.IGNORECASE):
            query = re.sub(r'^\s*INSERT\s+OR\s+IGNORE\s+INTO\s+', 'INSERT INTO ', query, flags=re.IGNORECASE)
            query = query.rstrip().rstrip(';') + ' ON CONFLICT DO NOTHING'
        query = query.replace('?', '%s')
        cursor = self._connection.execute(query, params) if params is not None else self._connection.execute(query)
        return PostgresCursor(cursor)

    def commit(self) -> None:
        self._connection.commit()

    def close(self) -> None:
        self._connection.close()


@contextmanager
def connection():
    if settings.database_url and settings.database_url.startswith('postgresql://'):
        from psycopg import connect
        from psycopg.rows import dict_row

        db = PostgresConnection(connect(settings.database_url, row_factory=dict_row))
    else:
        db = sqlite3.connect(settings.database_path)
        db.row_factory = sqlite3.Row
    try:
        yield db
        db.commit()
    finally:
        db.close()

def init_db() -> None:
    with connection() as db:
        schema = '''
        CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL, last_login_at TEXT);
        CREATE TABLE IF NOT EXISTS user_logins (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, email TEXT NOT NULL, logged_in_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE INDEX IF NOT EXISTS idx_user_logins_date ON user_logins(logged_in_at DESC);
        CREATE TABLE IF NOT EXISTS profiles (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, company_id TEXT NOT NULL, role_id TEXT NOT NULL, round_id TEXT NOT NULL, attempt_no INTEGER NOT NULL, score REAL NOT NULL, outcome TEXT NOT NULL, breakdown TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS plans (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, company_id TEXT NOT NULL, failed_round_id TEXT NOT NULL, retake_due TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS resumes (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, filename TEXT NOT NULL, extracted_text TEXT NOT NULL, profile_patch TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS question_exposures (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, company_id TEXT NOT NULL, role_id TEXT NOT NULL, round_id TEXT NOT NULL, question_key TEXT NOT NULL, question_payload TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(user_id, question_key));
        CREATE TABLE IF NOT EXISTS email_outbox (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, email_type TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, scheduled_for TEXT NOT NULL, sent_at TEXT, status TEXT NOT NULL, created_at TEXT NOT NULL, read_at TEXT);
        CREATE TABLE IF NOT EXISTS historical_reports (id TEXT PRIMARY KEY, company_id TEXT NOT NULL, role_id TEXT NOT NULL, year INTEGER NOT NULL, round_name TEXT NOT NULL, topic TEXT NOT NULL, subtopic TEXT NOT NULL, question_type TEXT NOT NULL, difficulty TEXT NOT NULL, candidate_experience TEXT NOT NULL, source TEXT NOT NULL, source_type TEXT NOT NULL, evidence_count INTEGER NOT NULL, confidence_score REAL NOT NULL, last_verified TEXT NOT NULL, notes TEXT NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS problems (id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, difficulty TEXT NOT NULL, topics TEXT NOT NULL, constraints TEXT NOT NULL, source TEXT NOT NULL, external_problem_id TEXT, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS test_cases (id TEXT PRIMARY KEY, problem_id TEXT NOT NULL, input TEXT NOT NULL, expected_output TEXT NOT NULL, is_hidden INTEGER NOT NULL, FOREIGN KEY(problem_id) REFERENCES problems(id));
        CREATE TABLE IF NOT EXISTS tests (id TEXT PRIMARY KEY, company_id TEXT NOT NULL, title TEXT NOT NULL, duration INTEGER NOT NULL, total_questions INTEGER NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS test_problems (id TEXT PRIMARY KEY, test_id TEXT NOT NULL, problem_id TEXT NOT NULL, question_order INTEGER NOT NULL, marks INTEGER NOT NULL, FOREIGN KEY(test_id) REFERENCES tests(id), FOREIGN KEY(problem_id) REFERENCES problems(id));
        CREATE TABLE IF NOT EXISTS submissions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, test_id TEXT NOT NULL, problem_id TEXT NOT NULL, language TEXT NOT NULL, code TEXT NOT NULL, status TEXT NOT NULL, execution_time REAL NOT NULL, memory_used REAL NOT NULL, submitted_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS submission_results (id TEXT PRIMARY KEY, submission_id TEXT NOT NULL, test_case_id TEXT NOT NULL, status TEXT NOT NULL, actual_output TEXT NOT NULL, expected_output TEXT NOT NULL, execution_time REAL NOT NULL, FOREIGN KEY(submission_id) REFERENCES submissions(id));
        CREATE TABLE IF NOT EXISTS test_violations (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, test_id TEXT NOT NULL, violation_type TEXT NOT NULL, timestamp TEXT NOT NULL, metadata TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS ai_usage (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, requested_on TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE INDEX IF NOT EXISTS idx_ai_usage_user_day ON ai_usage(user_id, requested_on);
        CREATE TABLE IF NOT EXISTS ai_quota_counters (user_id TEXT NOT NULL, requested_on TEXT NOT NULL, requests INTEGER NOT NULL, PRIMARY KEY(user_id, requested_on));
        CREATE TABLE IF NOT EXISTS admin_user_settings (user_id TEXT PRIMARY KEY, ai_daily_limit INTEGER, suspended INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE TABLE IF NOT EXISTS admin_questions (id TEXT PRIMARY KEY, company_id TEXT NOT NULL, role_id TEXT NOT NULL, round_id TEXT NOT NULL, kind TEXT NOT NULL, topic TEXT NOT NULL, difficulty TEXT NOT NULL, payload TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_by TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE INDEX IF NOT EXISTS idx_admin_questions_scope ON admin_questions(company_id, role_id, round_id, kind, active);
        CREATE TABLE IF NOT EXISTS password_reset_tokens (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, token_hash TEXT UNIQUE NOT NULL, expires_at TEXT NOT NULL, used_at TEXT, created_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user ON password_reset_tokens(user_id);
        CREATE INDEX IF NOT EXISTS idx_attempts_user_created ON attempts(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_resumes_user_created ON resumes(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_submissions_user_submitted ON submissions(user_id, submitted_at DESC);
        CREATE INDEX IF NOT EXISTS idx_historical_reports_scope ON historical_reports(company_id, role_id, year DESC);
        CREATE TABLE IF NOT EXISTS suggestions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL, message TEXT NOT NULL, target_company TEXT, status TEXT NOT NULL DEFAULT 'PENDING', admin_reply TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE INDEX IF NOT EXISTS idx_suggestions_user ON suggestions(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_suggestions_status ON suggestions(status, created_at DESC);
        '''
        if isinstance(db, PostgresConnection):
            for statement in schema.split(';'):
                if statement.strip():
                    db.execute(statement)
        else:
            db.executescript(schema)
        try:
            db.execute('ALTER TABLE email_outbox ADD COLUMN read_at TEXT')
        except Exception:
            pass

def dump(value: object) -> str: return json.dumps(value)
def load(value: str) -> object: return json.loads(value)
