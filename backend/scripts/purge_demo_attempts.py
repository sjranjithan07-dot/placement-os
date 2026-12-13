"""Remove the illustrative demo attempts that older builds seeded for every new user.

Dry run by default. Run from the repository root:
    python -m backend.scripts.purge_demo_attempts            # report only
    python -m backend.scripts.purge_demo_attempts --apply    # delete
"""
import argparse
import uuid

from backend.app.database import connection

SEEDED_FEEDBACK = (
    "Foundational attempt. Needs practice in Data Structures (Arrays & Linked Lists) and SQL Joins.",
    "Outstanding progress! You jumped from 65% to 88% (+23 points). DSA and Java significantly improved. Only minor SQL indexing drills remain.",
    "Solid performance. Your score was 72/100, but your personal record remains preserved at 88/100 (🏆 Best Score). Re-drill DBMS transactions to bounce back.",
    "Initial attempt for Infosys completed with 75% accuracy.",
    "Improved to 82/100 (+7 points). Pseudocode tracing accuracy significantly boosted.",
    "In progress. Cloud IaaS/PaaS responsibility model needs revision.",
)


def find_demo_sessions(db) -> list:
    placeholders = ','.join('?' for _ in SEEDED_FEEDBACK)
    return db.execute(
        f"""
        SELECT s.id, s.user_id, s.company_id, s.assessment_type, s.created_at
        FROM interview_sessions s
        JOIN evaluation_reports r ON r.session_id = s.id
        WHERE r.ai_feedback IN ({placeholders})
        """,
        SEEDED_FEEDBACK,
    ).fetchall()


def _rebuild_best_score(db, user_id: str, company_id: str, assessment_type: str) -> None:
    rows = db.execute(
        """
        SELECT id, score, created_at FROM interview_sessions
        WHERE user_id = ? AND company_id = ? AND assessment_type = ?
        ORDER BY created_at ASC
        """,
        (user_id, company_id, assessment_type),
    ).fetchall()
    if not rows:
        return
    best = max(rows, key=lambda r: r['score'])
    first, latest = rows[0], rows[-1]
    db.execute(
        """
        INSERT INTO company_best_scores (
            id, user_id, company_id, assessment_type, best_session_id, best_score, latest_score,
            total_attempts, first_score, improvement_delta, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            f"cbs_{uuid.uuid4().hex[:10]}", user_id, company_id, assessment_type, best['id'],
            best['score'], latest['score'], len(rows), first['score'],
            round(best['score'] - first['score'], 1), latest['created_at'],
        ),
    )


def purge(apply: bool) -> int:
    with connection() as db:
        sessions = find_demo_sessions(db)
        if not apply:
            return len(sessions)
        affected = {(s['user_id'], s['company_id'], s['assessment_type']) for s in sessions}
        for user_id, company_id, assessment_type in affected:
            db.execute(
                'DELETE FROM company_best_scores WHERE user_id = ? AND company_id = ? AND assessment_type = ?',
                (user_id, company_id, assessment_type),
            )
        for s in sessions:
            db.execute('DELETE FROM interview_answers WHERE session_id = ?', (s['id'],))
            db.execute('DELETE FROM evaluation_reports WHERE session_id = ?', (s['id'],))
            db.execute('DELETE FROM interview_sessions WHERE id = ?', (s['id'],))
            db.execute(
                'DELETE FROM attempts WHERE user_id = ? AND company_id = ? AND created_at = ?',
                (s['user_id'], s['company_id'], s['created_at']),
            )
        for user_id, company_id, assessment_type in affected:
            _rebuild_best_score(db, user_id, company_id, assessment_type)
        return len(sessions)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--apply', action='store_true', help='Delete the demo attempts instead of only counting them.')
    args = parser.parse_args()
    count = purge(args.apply)
    print(f"{'Deleted' if args.apply else 'Found'} {count} seeded demo session(s).")


if __name__ == '__main__':
    main()
