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

    @property
    def rowcount(self) -> int:
        return getattr(self._cursor, "rowcount", -1)

    @property
    def lastrowid(self) -> Any:
        return getattr(self._cursor, "lastrowid", None)


class PostgresConnection:
    def __init__(self, connection: Any):
        self._connection = connection

    def execute(self, query: str, params: Any = None) -> PostgresCursor:
        query = re.sub(r'(?<!:):([A-Za-z_]\w*)', r'%(\1)s', query)
        # SQLite's INSERT OR IGNORE syntax is used for idempotent writes.
        # PostgreSQL expresses the same intent with ON CONFLICT DO NOTHING.
        if re.match(r'^\s*INSERT\s+OR\s+IGNORE\s+INTO\s+', query, flags=re.IGNORECASE):
            query = re.sub(r'^\s*INSERT\s+OR\s+IGNORE\s+INTO\s+', 'INSERT INTO ', query, flags=re.IGNORECASE)
            query = query.rstrip().rstrip(';') + ' ON CONFLICT DO NOTHING'

        # Translate SQLite INSERT OR REPLACE INTO table (col1, col2, ...) VALUES (...) to PostgreSQL ON CONFLICT DO UPDATE
        replace_match = re.match(r'^\s*INSERT\s+OR\s+REPLACE\s+INTO\s+([a-zA-Z_]\w*)\s*\(([^)]+)\)\s*VALUES', query, flags=re.IGNORECASE)
        if replace_match:
            table_name = replace_match.group(1).lower()
            cols = [c.strip() for c in replace_match.group(2).split(',') if c.strip()]
            pk_map = {
                'profiles': ['user_id'],
                'admin_roles': ['user_id', 'role'],
                'ai_quota_counters': ['user_id', 'requested_on'],
                'admin_user_settings': ['user_id'],
                'company_best_scores': ['user_id', 'company_id', 'assessment_type'],
            }
            pk_cols = pk_map.get(table_name, ['id'])
            update_cols = [c for c in cols if c.lower() not in [p.lower() for p in pk_cols]]
            query = re.sub(r'^\s*INSERT\s+OR\s+REPLACE\s+INTO\s+', 'INSERT INTO ', query, flags=re.IGNORECASE)
            clean_query = query.rstrip().rstrip(';')
            if update_cols:
                set_clause = ", ".join(f"{c} = EXCLUDED.{c}" for c in update_cols)
                query = f"{clean_query} ON CONFLICT ({', '.join(pk_cols)}) DO UPDATE SET {set_clause}"
            else:
                query = f"{clean_query} ON CONFLICT ({', '.join(pk_cols)}) DO NOTHING"
        query = query.replace('?', '%s')
        cursor = self._connection.execute(query, params) if params is not None else self._connection.execute(query)
        return PostgresCursor(cursor)

    def commit(self) -> None:
        self._connection.commit()

    def close(self) -> None:
        self._connection.close()


import os
import queue
import threading
import time

class PostgresConnectionPool:
    def __init__(self, dsn: str, max_connections: int = 20, timeout: float = 3.0):
        self.dsn = dsn
        self.max_connections = max_connections
        self.timeout = timeout
        self._pool: queue.Queue = queue.Queue(maxsize=max_connections)
        self._active_count = 0
        self._lock = threading.Lock()

    def _create_raw(self):
        from psycopg import connect
        from psycopg.rows import dict_row
        return connect(self.dsn, row_factory=dict_row, connect_timeout=self.timeout)

    def _is_healthy(self, conn) -> bool:
        try:
            conn.execute("SELECT 1")
            return True
        except Exception:
            return False

    def _destroy_connection(self, conn):
        try:
            conn.close()
        except Exception:
            pass
        with self._lock:
            self._active_count = max(0, self._active_count - 1)

    def get_connection(self):
        # 1. Drain and test idle connections from the pool
        while True:
            try:
                conn = self._pool.get_nowait()
            except queue.Empty:
                break

            if self._is_healthy(conn):
                return conn
            # Stale connection detected: clean up and properly decrement active count!
            self._destroy_connection(conn)

        # 2. If under capacity, spawn a fresh connection
        with self._lock:
            if self._active_count < self.max_connections:
                conn = self._create_raw()
                self._active_count += 1
                return conn

        # 3. Pool is at capacity: wait for an available connection within timeout
        deadline = time.time() + self.timeout
        while time.time() < deadline:
            wait_time = max(0.05, deadline - time.time())
            try:
                conn = self._pool.get(timeout=wait_time)
                if self._is_healthy(conn):
                    return conn
                self._destroy_connection(conn)
                # Slot has now opened up; create a fresh connection
                with self._lock:
                    if self._active_count < self.max_connections:
                        conn = self._create_raw()
                        self._active_count += 1
                        return conn
            except queue.Empty:
                break

        # Final check if slot became available
        with self._lock:
            if self._active_count < self.max_connections:
                conn = self._create_raw()
                self._active_count += 1
                return conn

        raise TimeoutError(f"PostgreSQL connection pool exhausted ({self.max_connections} active connections)")

    def release_connection(self, conn, discard: bool = False):
        if discard:
            self._destroy_connection(conn)
            return

        try:
            self._pool.put_nowait(conn)
        except queue.Full:
            self._destroy_connection(conn)


_pg_pool: PostgresConnectionPool | None = None


@contextmanager
def connection():
    global _pg_pool
    if settings.database_url and settings.database_url.startswith('postgresql://'):
        if _pg_pool is None or _pg_pool.dsn != settings.database_url:
            _pg_pool = PostgresConnectionPool(settings.database_url)
        raw_conn = None
        discard = False
        try:
            raw_conn = _pg_pool.get_connection()
            db = PostgresConnection(raw_conn)
        except Exception as exc:
            allow_fallback = os.getenv('ALLOW_SQLITE_FALLBACK', 'false').lower() in ('true', '1')
            if not allow_fallback:
                raise RuntimeError(
                    f"Production database connection failed: Unable to connect to PostgreSQL. "
                    f"Silent fallback to SQLite is disabled to prevent student data fragmentation. Error: {exc}"
                ) from exc
            db = sqlite3.connect(settings.database_path)
            db.row_factory = sqlite3.Row
            raw_conn = None

        try:
            yield db
            db.commit()
        except Exception:
            discard = True
            raise
        finally:
            if raw_conn is not None and _pg_pool is not None:
                _pg_pool.release_connection(raw_conn, discard=discard)
            elif raw_conn is None and hasattr(db, 'close'):
                db.close()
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
        CREATE TABLE IF NOT EXISTS company_selections (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, company_id TEXT NOT NULL, target_role_id TEXT NOT NULL, created_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE INDEX IF NOT EXISTS idx_company_selections_user ON company_selections(user_id);
        CREATE TABLE IF NOT EXISTS recovery_roadmaps (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, status TEXT NOT NULL, selected_companies TEXT NOT NULL, target_role TEXT NOT NULL, previous_score REAL NOT NULL, new_score REAL, weak_topics TEXT NOT NULL, start_date TEXT NOT NULL, assessment_date TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE INDEX IF NOT EXISTS idx_recovery_roadmaps_user ON recovery_roadmaps(user_id, created_at DESC);
        CREATE TABLE IF NOT EXISTS companies (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            official_career_url TEXT NOT NULL,
            tier TEXT NOT NULL,
            company_type TEXT NOT NULL DEFAULT 'Product',
            blueprint_confidence TEXT NOT NULL DEFAULT 'Medium',
            research_status TEXT NOT NULL DEFAULT 'Partially researched',
            research_date TEXT,
            description TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            last_verified_at TEXT NOT NULL,
            source_url TEXT NOT NULL,
            data_notice TEXT NOT NULL,
            compensation TEXT,
            unresolved_conflicts TEXT,
            evaluation_weights TEXT,
            hiring_tracks TEXT,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_companies_tier ON companies(tier);
        CREATE TABLE IF NOT EXISTS job_roles (id TEXT PRIMARY KEY, company_id TEXT NOT NULL, role_name TEXT NOT NULL, hiring_program TEXT NOT NULL, difficulty_level TEXT NOT NULL, required_skills TEXT NOT NULL, eligibility TEXT NOT NULL, location TEXT NOT NULL, created_at TEXT NOT NULL, FOREIGN KEY(company_id) REFERENCES companies(id));
        CREATE INDEX IF NOT EXISTS idx_job_roles_company ON job_roles(company_id);
        CREATE TABLE IF NOT EXISTS hiring_processes (id TEXT PRIMARY KEY, company_id TEXT NOT NULL, job_role_id TEXT NOT NULL, round_order INTEGER NOT NULL, round_name TEXT NOT NULL, round_type TEXT NOT NULL, round_description TEXT NOT NULL, topics TEXT NOT NULL, duration_minutes INTEGER NOT NULL, source_url TEXT NOT NULL, last_verified_at TEXT NOT NULL, applicable_hiring_program TEXT NOT NULL, created_at TEXT NOT NULL, FOREIGN KEY(company_id) REFERENCES companies(id), FOREIGN KEY(job_role_id) REFERENCES job_roles(id));
        CREATE INDEX IF NOT EXISTS idx_hiring_processes_company ON hiring_processes(company_id, job_role_id);
        CREATE TABLE IF NOT EXISTS interview_questions (id TEXT PRIMARY KEY, company_id TEXT NOT NULL, job_role_id TEXT NOT NULL, topic TEXT NOT NULL, question TEXT NOT NULL, question_source TEXT NOT NULL, difficulty TEXT NOT NULL, options TEXT, correct_answer TEXT, explanation TEXT, created_at TEXT NOT NULL, FOREIGN KEY(company_id) REFERENCES companies(id));
        CREATE INDEX IF NOT EXISTS idx_interview_questions_company ON interview_questions(company_id, job_role_id);
        CREATE INDEX IF NOT EXISTS idx_interview_questions_source ON interview_questions(question_source);
        CREATE TABLE IF NOT EXISTS interview_sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, company_id TEXT NOT NULL, job_role_id TEXT NOT NULL, assessment_id TEXT NOT NULL, assessment_type TEXT NOT NULL, assessment_title TEXT NOT NULL, attempt_number INTEGER NOT NULL, score REAL NOT NULL, max_score REAL NOT NULL DEFAULT 100.0, accuracy REAL NOT NULL, duration_seconds INTEGER NOT NULL, status TEXT NOT NULL, started_at TEXT NOT NULL, completed_at TEXT NOT NULL, created_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(company_id) REFERENCES companies(id));
        CREATE INDEX IF NOT EXISTS idx_interview_sessions_user ON interview_sessions(user_id, company_id, assessment_type, attempt_number DESC);
        CREATE TABLE IF NOT EXISTS interview_answers (id TEXT PRIMARY KEY, session_id TEXT NOT NULL, question_id TEXT NOT NULL, topic TEXT NOT NULL, question_text TEXT NOT NULL, user_answer TEXT, correct_answer TEXT, is_correct INTEGER NOT NULL, score_awarded REAL NOT NULL, feedback TEXT, FOREIGN KEY(session_id) REFERENCES interview_sessions(id));
        CREATE INDEX IF NOT EXISTS idx_interview_answers_session ON interview_answers(session_id);
        CREATE TABLE IF NOT EXISTS evaluation_reports (id TEXT PRIMARY KEY, session_id TEXT NOT NULL, technical_score REAL, aptitude_score REAL, communication_score REAL, weak_topics TEXT NOT NULL, strengths TEXT NOT NULL, ai_feedback TEXT NOT NULL, topic_breakdown TEXT NOT NULL, delta_from_previous REAL, FOREIGN KEY(session_id) REFERENCES interview_sessions(id));
        CREATE INDEX IF NOT EXISTS idx_evaluation_reports_session ON evaluation_reports(session_id);
        CREATE TABLE IF NOT EXISTS company_best_scores (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, company_id TEXT NOT NULL, assessment_type TEXT NOT NULL, best_session_id TEXT NOT NULL, best_score REAL NOT NULL, latest_score REAL NOT NULL, total_attempts INTEGER NOT NULL DEFAULT 1, first_score REAL NOT NULL, improvement_delta REAL NOT NULL, updated_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(company_id) REFERENCES companies(id), FOREIGN KEY(best_session_id) REFERENCES interview_sessions(id), UNIQUE(user_id, company_id, assessment_type));
        CREATE INDEX IF NOT EXISTS idx_company_best_scores_user ON company_best_scores(user_id, company_id);
        CREATE TABLE IF NOT EXISTS announcements (id TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT NOT NULL, target_type TEXT NOT NULL DEFAULT 'ALL', target_value TEXT, priority TEXT NOT NULL DEFAULT 'NORMAL', created_by TEXT NOT NULL, created_at TEXT NOT NULL, expires_at TEXT);
        CREATE INDEX IF NOT EXISTS idx_announcements_target ON announcements(target_type, created_at DESC);
        CREATE TABLE IF NOT EXISTS audit_logs (id TEXT PRIMARY KEY, admin_id TEXT NOT NULL, admin_email TEXT NOT NULL, action TEXT NOT NULL, resource_type TEXT NOT NULL, resource_id TEXT, details TEXT NOT NULL, ip_address TEXT, timestamp TEXT NOT NULL);
        CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action, timestamp DESC);
        CREATE TABLE IF NOT EXISTS admin_roles (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, user_email TEXT NOT NULL, role TEXT NOT NULL, department TEXT, assigned_by TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(user_id, role));
        CREATE INDEX IF NOT EXISTS idx_admin_roles_user ON admin_roles(user_id);
        CREATE TABLE IF NOT EXISTS roadmap_email_dispatches (id TEXT PRIMARY KEY, batch_id TEXT NOT NULL, user_id TEXT NOT NULL, student_name TEXT NOT NULL, student_email TEXT NOT NULL, target_company TEXT, admin_id TEXT NOT NULL, admin_email TEXT NOT NULL, status TEXT NOT NULL, error_reason TEXT, provider TEXT, provider_response TEXT, sent_at TEXT, created_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE INDEX IF NOT EXISTS idx_roadmap_email_batch ON roadmap_email_dispatches(batch_id);
        CREATE INDEX IF NOT EXISTS idx_roadmap_email_user ON roadmap_email_dispatches(user_id, sent_at DESC);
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
        for col_stmt in [
            "ALTER TABLE companies ADD COLUMN company_type TEXT NOT NULL DEFAULT 'Product'",
            "ALTER TABLE companies ADD COLUMN blueprint_confidence TEXT NOT NULL DEFAULT 'Medium'",
            "ALTER TABLE companies ADD COLUMN research_status TEXT NOT NULL DEFAULT 'Partially researched'",
            "ALTER TABLE companies ADD COLUMN research_date TEXT",
            "ALTER TABLE companies ADD COLUMN compensation TEXT",
            "ALTER TABLE companies ADD COLUMN unresolved_conflicts TEXT",
            "ALTER TABLE companies ADD COLUMN evaluation_weights TEXT",
            "ALTER TABLE companies ADD COLUMN hiring_tracks TEXT",
            "ALTER TABLE admin_user_settings ADD COLUMN ai_daily_limit INTEGER",
            "ALTER TABLE admin_user_settings ADD COLUMN updated_at TEXT",
            "ALTER TABLE admin_roles ADD COLUMN assigned_by TEXT NOT NULL DEFAULT 'system'",
            "ALTER TABLE admin_roles ADD COLUMN created_at TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE users ADD COLUMN password_hash TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE users ADD COLUMN created_at TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE users ADD COLUMN last_login_at TEXT",
        ]:
            try:
                db.execute(col_stmt)
            except Exception:
                pass
        try:
            db.execute('CREATE INDEX IF NOT EXISTS idx_companies_type ON companies(company_type)')
        except Exception:
            pass
        try:
            db.execute('CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_roles_user_role ON admin_roles(user_id, role)')
        except Exception:
            pass

def dump(value: object) -> str: return json.dumps(value)
def load(value: str) -> object: return json.loads(value)
