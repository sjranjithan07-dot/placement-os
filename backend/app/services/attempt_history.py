import json
import uuid
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional
from ..database import connection, dump, load


def record_assessment_attempt(
    user_id: str,
    company_id: str,
    job_role_id: str,
    assessment_type: str,
    assessment_title: str,
    score: float,
    max_score: float = 100.0,
    duration_seconds: int = 1800,
    answers: Optional[List[Dict[str, Any]]] = None,
    topic_breakdown: Optional[Dict[str, float]] = None,
    weak_topics: Optional[List[str]] = None,
    strengths: Optional[List[str]] = None,
    ai_feedback: Optional[str] = None
) -> Dict[str, Any]:
    """Records an assessment attempt and atomically updates the company best score."""
    now = datetime.utcnow().isoformat() + "Z"
    session_id = f"sess_{uuid.uuid4().hex[:12]}"
    answers = answers or []
    weak_topics = weak_topics or []
    strengths = strengths or []
    topic_breakdown = topic_breakdown or {}

    correct_count = sum(1 for a in answers if a.get("is_correct"))
    accuracy = round((correct_count / len(answers)) * 100, 1) if answers else round((score / max_score) * 100, 1)

    with connection() as db:
        # 1. Determine attempt number & previous attempt score
        prev_attempts = db.execute(
            """
            SELECT id, score, attempt_number FROM interview_sessions 
            WHERE user_id = ? AND company_id = ? AND assessment_type = ?
            ORDER BY attempt_number DESC LIMIT 1
            """,
            (user_id, company_id, assessment_type)
        ).fetchone()

        attempt_number = (prev_attempts["attempt_number"] + 1) if prev_attempts else 1
        delta_from_previous = round(score - prev_attempts["score"], 1) if prev_attempts else 0.0

        # Default feedback if not supplied
        if not ai_feedback:
            if delta_from_previous > 0:
                ai_feedback = f"Great progress! You improved by +{delta_from_previous} points compared to Attempt #{attempt_number - 1}. Keep reinforcing {', '.join(weak_topics) if weak_topics else 'core topics'}."
            elif delta_from_previous < 0:
                ai_feedback = f"Score dipped by {abs(delta_from_previous)} points from your previous attempt. Revisit foundational drills in {', '.join(weak_topics) if weak_topics else 'weak areas'} before re-attempting."
            else:
                ai_feedback = f"Baseline attempt recorded. Focus on {', '.join(weak_topics) if weak_topics else 'problem-solving speed'} to boost your score in Attempt #{attempt_number + 1}."

        # 2. Insert interview_sessions
        started_at = (datetime.utcnow() - timedelta(seconds=duration_seconds)).isoformat() + "Z"
        db.execute(
            """
            INSERT INTO interview_sessions (
                id, user_id, company_id, job_role_id, assessment_id, assessment_type, assessment_title,
                attempt_number, score, max_score, accuracy, duration_seconds, status, started_at, completed_at, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?, ?, ?)
            """,
            (
                session_id, user_id, company_id, job_role_id, f"{company_id}_{assessment_type.lower()}",
                assessment_type, assessment_title, attempt_number, score, max_score, accuracy,
                duration_seconds, started_at, now, now
            )
        )

        # 3. Insert interview_answers
        for idx, ans in enumerate(answers):
            ans_id = f"ans_{uuid.uuid4().hex[:10]}"
            db.execute(
                """
                INSERT INTO interview_answers (
                    id, session_id, question_id, topic, question_text, user_answer, correct_answer, is_correct, score_awarded, feedback
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    ans_id, session_id, ans.get("question_id", f"q_{idx+1}"), ans.get("topic", "General"),
                    ans.get("question_text", f"Question {idx+1}"), ans.get("user_answer", ""),
                    ans.get("correct_answer", ""), 1 if ans.get("is_correct") else 0,
                    float(ans.get("score_awarded", 1.0 if ans.get("is_correct") else 0.0)),
                    ans.get("feedback", "")
                )
            )

        # 4. Insert evaluation_reports
        report_id = f"rep_{uuid.uuid4().hex[:10]}"
        db.execute(
            """
            INSERT INTO evaluation_reports (
                id, session_id, technical_score, aptitude_score, communication_score, weak_topics, strengths, ai_feedback, topic_breakdown, delta_from_previous
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                report_id, session_id,
                topic_breakdown.get("Technical", score),
                topic_breakdown.get("Aptitude", score),
                topic_breakdown.get("Communication", 80.0),
                dump(weak_topics), dump(strengths), ai_feedback, dump(topic_breakdown), delta_from_previous
            )
        )

        # 5. Atomically update or insert into company_best_scores
        existing_best = db.execute(
            """
            SELECT * FROM company_best_scores
            WHERE user_id = ? AND company_id = ? AND assessment_type = ?
            """,
            (user_id, company_id, assessment_type)
        ).fetchone()

        if not existing_best:
            best_score_id = f"cbs_{uuid.uuid4().hex[:10]}"
            db.execute(
                """
                INSERT INTO company_best_scores (
                    id, user_id, company_id, assessment_type, best_session_id, best_score, latest_score, total_attempts, first_score, improvement_delta, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 0.0, ?)
                """,
                (best_score_id, user_id, company_id, assessment_type, session_id, score, score, score, now)
            )
            is_new_best = True
            final_best_score = score
            total_attempts = 1
            improvement_delta = 0.0
        else:
            first_score = existing_best["first_score"]
            old_best_score = existing_best["best_score"]
            is_new_best = score > old_best_score

            final_best_score = max(old_best_score, score)
            final_best_session_id = session_id if is_new_best else existing_best["best_session_id"]
            total_attempts = existing_best["total_attempts"] + 1
            improvement_delta = round(final_best_score - first_score, 1)

            db.execute(
                """
                UPDATE company_best_scores
                SET best_session_id = ?, best_score = ?, latest_score = ?, total_attempts = ?, improvement_delta = ?, updated_at = ?
                WHERE user_id = ? AND company_id = ? AND assessment_type = ?
                """,
                (
                    final_best_session_id, final_best_score, score, total_attempts,
                    improvement_delta, now, user_id, company_id, assessment_type
                )
            )

        # Cross-table synchronization for unified platform intelligence (Skill Gaps, Roadmap, Analytics)
        # Avoid duplicate insert if journey.py or caller already recorded an attempt within the last 5 seconds
        already_in_attempts = db.execute(
            'SELECT 1 FROM attempts WHERE user_id=? AND company_id=? AND score=? AND created_at >= ?',
            (user_id, company_id, float(score), (datetime.utcnow() - timedelta(seconds=5)).isoformat())
        ).fetchone()
        if not already_in_attempts:
            cnt_row = db.execute(
                'SELECT COUNT(*) FROM attempts WHERE user_id=? AND company_id=?',
                (user_id, company_id)
            ).fetchone()
            att_no = (cnt_row[0] if cnt_row else 0) + 1
            db.execute(
                'INSERT INTO attempts (id, user_id, company_id, role_id, round_id, attempt_no, score, outcome, breakdown, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                (
                    f"att_{uuid.uuid4().hex[:12]}",
                    user_id,
                    company_id,
                    job_role_id,
                    'round-1',
                    att_no,
                    float(score),
                    'RECORDED',
                    dump({'topic_scores': topic_breakdown or {}, 'weak_topics': weak_topics or []}),
                    now
                )
            )

    return {
        "session_id": session_id,
        "company_id": company_id,
        "assessment_type": assessment_type,
        "attempt_number": attempt_number,
        "score": score,
        "max_score": max_score,
        "accuracy": accuracy,
        "delta_from_previous": delta_from_previous,
        "is_best_score": is_new_best,
        "best_score": final_best_score,
        "latest_score": score,
        "total_attempts": total_attempts,
        "improvement_delta": improvement_delta,
        "ai_feedback": ai_feedback,
        "completed_at": now
    }


def seed_demo_attempts_if_empty(user_id: str):
    """Seeds the exact illustrative multi-attempt records (TCS, Infosys, Accenture) for demo and fresh users."""
    with connection() as db:
        count = db.execute("SELECT COUNT(*) as cnt FROM interview_sessions WHERE user_id = ?", (user_id,)).fetchone()
        if count and count["cnt"] > 0:
            return

    now = datetime.utcnow()

    # Attempt 1 for TCS: Score 65/100, Accuracy 70%, Weak Topics: DSA, DBMS
    t1_time = (now - timedelta(days=5)).isoformat() + "Z"
    t1_id = f"demo_tcs_1_{user_id[:8]}"
    record_assessment_attempt(
        user_id=user_id,
        company_id="tcs",
        job_role_id="tcs_nqt_all",
        assessment_type="TECHNICAL_ASSESSMENT",
        assessment_title="TCS Technical Assessment",
        score=65.0,
        max_score=100.0,
        duration_seconds=2100,
        topic_breakdown={"Quantitative Aptitude": 75, "Logical Reasoning": 70, "DSA": 50, "DBMS": 55, "Java Programming": 65},
        weak_topics=["DSA", "DBMS"],
        strengths=["Quantitative Aptitude", "Logical Reasoning"],
        ai_feedback="Foundational attempt. Needs practice in Data Structures (Arrays & Linked Lists) and SQL Joins.",
        answers=[
            {"question_id": "q1", "topic": "DSA", "question_text": "Time complexity of searching in a balanced BST", "user_answer": "O(N)", "correct_answer": "O(log N)", "is_correct": False, "score_awarded": 0.0, "feedback": "Balanced BST height is log N."},
            {"question_id": "q2", "topic": "DBMS", "question_text": "Which normal form removes partial dependency?", "user_answer": "3NF", "correct_answer": "2NF", "is_correct": False, "score_awarded": 0.0, "feedback": "2NF eliminates partial dependency on composite candidate key."},
            {"question_id": "q3", "topic": "Aptitude", "question_text": "Train speed platform problem", "user_answer": "180 meters", "correct_answer": "180 meters", "is_correct": True, "score_awarded": 1.0, "feedback": "Accurately calculated speed conversion 54*(5/18)=15 m/s."},
            {"question_id": "q4", "topic": "Java", "question_text": "Can abstract class have constructor?", "user_answer": "Yes", "correct_answer": "Yes", "is_correct": True, "score_awarded": 1.0, "feedback": "Correct. Abstract classes have constructors called via super()."}
        ]
    )

    # Attempt 2 for TCS: Score 88/100 (🏆 Best Score), Accuracy 90%, Weak Topics: DBMS
    record_assessment_attempt(
        user_id=user_id,
        company_id="tcs",
        job_role_id="tcs_nqt_all",
        assessment_type="TECHNICAL_ASSESSMENT",
        assessment_title="TCS Technical Assessment",
        score=88.0,
        max_score=100.0,
        duration_seconds=1950,
        topic_breakdown={"Quantitative Aptitude": 90, "Logical Reasoning": 92, "DSA": 85, "DBMS": 72, "Java Programming": 90},
        weak_topics=["DBMS"],
        strengths=["Quantitative Aptitude", "Logical Reasoning", "DSA", "Java Programming"],
        ai_feedback="Outstanding progress! You jumped from 65% to 88% (+23 points). DSA and Java significantly improved. Only minor SQL indexing drills remain.",
        answers=[
            {"question_id": "q1", "topic": "DSA", "question_text": "Time complexity of searching in a balanced BST", "user_answer": "O(log N)", "correct_answer": "O(log N)", "is_correct": True, "score_awarded": 1.0, "feedback": "Mastered."},
            {"question_id": "q2", "topic": "DBMS", "question_text": "Which normal form removes transitive dependency?", "user_answer": "3NF", "correct_answer": "3NF", "is_correct": True, "score_awarded": 1.0, "feedback": "Correct."},
            {"question_id": "q3", "topic": "Aptitude", "question_text": "Percentage profit formula", "user_answer": "15%", "correct_answer": "15%", "is_correct": True, "score_awarded": 1.0, "feedback": "Correct."},
            {"question_id": "q4", "topic": "Java", "question_text": "Dynamic method dispatch mechanism", "user_answer": "Overriding", "correct_answer": "Overriding", "is_correct": True, "score_awarded": 1.0, "feedback": "Correct."}
        ]
    )

    # Attempt 3 for TCS: Score 72/100, Best score remains 88/100!
    record_assessment_attempt(
        user_id=user_id,
        company_id="tcs",
        job_role_id="tcs_nqt_all",
        assessment_type="TECHNICAL_ASSESSMENT",
        assessment_title="TCS Technical Assessment",
        score=72.0,
        max_score=100.0,
        duration_seconds=1800,
        topic_breakdown={"Quantitative Aptitude": 80, "Logical Reasoning": 75, "DSA": 70, "DBMS": 68, "Java Programming": 72},
        weak_topics=["DBMS", "DSA"],
        strengths=["Quantitative Aptitude"],
        ai_feedback="Solid performance. Your score was 72/100, but your personal record remains preserved at 88/100 (🏆 Best Score). Re-drill DBMS transactions to bounce back.",
        answers=[
            {"question_id": "q1", "topic": "DSA", "question_text": "Cycle detection in linked list", "user_answer": "Floyd Tortoise & Hare", "correct_answer": "Floyd Tortoise & Hare", "is_correct": True, "score_awarded": 1.0, "feedback": "Correct."},
            {"question_id": "q2", "topic": "DBMS", "question_text": "ACID isolation levels", "user_answer": "Repeatable Read", "correct_answer": "Serializable", "is_correct": False, "score_awarded": 0.0, "feedback": "Serializable is highest isolation level."},
            {"question_id": "q3", "topic": "Aptitude", "question_text": "Work done ratio", "user_answer": "20 days", "correct_answer": "20 days", "is_correct": True, "score_awarded": 1.0, "feedback": "Correct."}
        ]
    )

    # Infosys (2 attempts: Attempt 1 = 75, Attempt 2 = 82)
    record_assessment_attempt(
        user_id=user_id,
        company_id="infosys",
        job_role_id="infosys_se",
        assessment_type="TECHNICAL_ASSESSMENT",
        assessment_title="Infosys Online Assessment",
        score=75.0,
        max_score=100.0,
        duration_seconds=2400,
        topic_breakdown={"Mathematical Thinking": 78, "Pseudocode": 70, "Verbal Ability": 80},
        weak_topics=["Pseudocode"],
        strengths=["Verbal Ability"],
        ai_feedback="Initial attempt for Infosys completed with 75% accuracy."
    )
    record_assessment_attempt(
        user_id=user_id,
        company_id="infosys",
        job_role_id="infosys_se",
        assessment_type="TECHNICAL_ASSESSMENT",
        assessment_title="Infosys Online Assessment",
        score=82.0,
        max_score=100.0,
        duration_seconds=2200,
        topic_breakdown={"Mathematical Thinking": 85, "Pseudocode": 82, "Verbal Ability": 84},
        weak_topics=[],
        strengths=["Mathematical Thinking", "Pseudocode", "Verbal Ability"],
        ai_feedback="Improved to 82/100 (+7 points). Pseudocode tracing accuracy significantly boosted."
    )

    # Accenture (1 attempt: Attempt 1 = 68)
    record_assessment_attempt(
        user_id=user_id,
        company_id="accenture",
        job_role_id="accenture_aaea",
        assessment_type="TECHNICAL_ASSESSMENT",
        assessment_title="Accenture Cognitive & Technical Assessment",
        score=68.0,
        max_score=100.0,
        duration_seconds=2700,
        topic_breakdown={"Critical Thinking": 72, "Cloud Fundamentals": 60, "Pseudocode": 65},
        weak_topics=["Cloud Fundamentals", "Network Security"],
        strengths=["Critical Thinking"],
        ai_feedback="In progress. Cloud IaaS/PaaS responsibility model needs revision."
    )


def get_user_company_summary(user_id: str) -> List[Dict[str, Any]]:
    """Retrieves high-level summary of company-wise attempts, best scores, and progress."""
    seed_demo_attempts_if_empty(user_id)

    with connection() as db:
        rows = db.execute(
            """
            SELECT 
                cbs.company_id,
                c.name as company_name,
                c.tier,
                cbs.assessment_type,
                cbs.best_session_id,
                cbs.best_score,
                cbs.latest_score,
                cbs.first_score,
                cbs.total_attempts,
                cbs.improvement_delta,
                cbs.updated_at
            FROM company_best_scores cbs
            JOIN companies c ON c.id = cbs.company_id
            WHERE cbs.user_id = ?
            ORDER BY cbs.updated_at DESC
            """,
            (user_id,)
        ).fetchall()

        results = []
        for r in rows:
            # Determine Progress Status
            best_sc = r["best_score"]
            delta = r["improvement_delta"]
            latest_sc = r["latest_score"]

            if best_sc >= 85.0:
                progress = "Mastered"
                progress_color = "emerald"
            elif delta > 0 or latest_sc > r["first_score"]:
                progress = "Improving"
                progress_color = "blue"
            else:
                progress = "In Progress"
                progress_color = "amber"

            results.append({
                "company_id": r["company_id"],
                "company_name": r["company_name"],
                "tier": r["tier"],
                "assessment_type": r["assessment_type"],
                "best_session_id": r["best_session_id"],
                "best_score": round(r["best_score"], 1),
                "latest_score": round(r["latest_score"], 1),
                "first_score": round(r["first_score"], 1),
                "total_attempts": r["total_attempts"],
                "improvement_delta": round(r["improvement_delta"], 1),
                "progress": progress,
                "progress_color": progress_color,
                "updated_at": r["updated_at"]
            })

        return results


def get_company_attempts_history(user_id: str, company_id: str, assessment_type: Optional[str] = None) -> Dict[str, Any]:
    """Retrieves complete chronological attempt history for a specific company with question review."""
    seed_demo_attempts_if_empty(user_id)

    with connection() as db:
        # 1. Get best score record
        best_query = "SELECT * FROM company_best_scores WHERE user_id = ? AND company_id = ?"
        params = [user_id, company_id]
        if assessment_type:
            best_query += " AND assessment_type = ?"
            params.append(assessment_type)
        best_query += " ORDER BY updated_at DESC"

        best_row = db.execute(best_query, tuple(params)).fetchone()
        best_session_id = best_row["best_session_id"] if best_row else None

        # 2. Get company details
        comp = db.execute("SELECT name, tier, official_career_url FROM companies WHERE id = ?", (company_id,)).fetchone()
        company_name = comp["name"] if comp else company_id.upper()
        tier = comp["tier"] if comp else "TIER_3"

        # 3. Get all sessions ordered by attempt_number DESC (latest first)
        sess_query = """
            SELECT s.*, r.technical_score, r.aptitude_score, r.communication_score,
                   r.weak_topics, r.strengths, r.ai_feedback, r.topic_breakdown, r.delta_from_previous
            FROM interview_sessions s
            LEFT JOIN evaluation_reports r ON r.session_id = s.id
            WHERE s.user_id = ? AND s.company_id = ?
        """
        sess_params = [user_id, company_id]
        if assessment_type:
            sess_query += " AND s.assessment_type = ?"
            sess_params.append(assessment_type)

        sess_query += " ORDER BY s.attempt_number DESC"
        sessions_rows = db.execute(sess_query, tuple(sess_params)).fetchall()

        attempts_list = []
        for s in sessions_rows:
            session_id = s["id"]
            is_best = (session_id == best_session_id)

            # Fetch question answers
            ans_rows = db.execute(
                "SELECT * FROM interview_answers WHERE session_id = ? ORDER BY id ASC",
                (session_id,)
            ).fetchall()

            answers = []
            for a in ans_rows:
                answers.append({
                    "id": a["id"],
                    "question_id": a["question_id"],
                    "topic": a["topic"],
                    "question_text": a["question_text"],
                    "user_answer": a["user_answer"],
                    "correct_answer": a["correct_answer"],
                    "is_correct": bool(a["is_correct"]),
                    "score_awarded": a["score_awarded"],
                    "feedback": a["feedback"]
                })

            weak_topics = []
            if s["weak_topics"]:
                try:
                    weak_topics = load(s["weak_topics"]) if isinstance(s["weak_topics"], str) else s["weak_topics"]
                except Exception:
                    weak_topics = []

            strengths = []
            if s["strengths"]:
                try:
                    strengths = load(s["strengths"]) if isinstance(s["strengths"], str) else s["strengths"]
                except Exception:
                    strengths = []

            topic_breakdown = {}
            if s["topic_breakdown"]:
                try:
                    topic_breakdown = load(s["topic_breakdown"]) if isinstance(s["topic_breakdown"], str) else s["topic_breakdown"]
                except Exception:
                    topic_breakdown = {}

            attempts_list.append({
                "session_id": session_id,
                "attempt_number": s["attempt_number"],
                "assessment_type": s["assessment_type"],
                "assessment_title": s["assessment_title"],
                "score": round(s["score"], 1),
                "max_score": round(s["max_score"], 1),
                "accuracy": round(s["accuracy"], 1),
                "duration_seconds": s["duration_seconds"],
                "duration_minutes": round(s["duration_seconds"] / 60, 1),
                "status": s["status"],
                "is_best_attempt": is_best,
                "delta_from_previous": round(s["delta_from_previous"], 1) if s["delta_from_previous"] is not None else 0.0,
                "weak_topics": weak_topics,
                "strengths": strengths,
                "topic_breakdown": topic_breakdown,
                "ai_feedback": s["ai_feedback"] or "Assessment completed successfully.",
                "completed_at": s["completed_at"],
                "answers": answers,
                "total_questions": len(answers),
                "correct_answers": sum(1 for a in answers if a["is_correct"])
            })

        return {
            "company_id": company_id,
            "company_name": company_name,
            "tier": tier,
            "summary": {
                "total_attempts": len(attempts_list),
                "best_score": round(best_row["best_score"], 1) if best_row else (attempts_list[0]["score"] if attempts_list else 0.0),
                "latest_score": round(best_row["latest_score"], 1) if best_row else (attempts_list[0]["score"] if attempts_list else 0.0),
                "first_score": round(best_row["first_score"], 1) if best_row else 0.0,
                "improvement_delta": round(best_row["improvement_delta"], 1) if best_row else 0.0,
                "best_session_id": best_session_id,
            },
            "attempts": attempts_list
        }


def get_revision_queue(user_id: str, company_id: Optional[str] = None) -> Dict[str, Any]:
    """Retrieves all past incorrect answers across sessions for targeted mistake-based revision."""
    seed_demo_attempts_if_empty(user_id)

    with connection() as db:
        query = """
            SELECT 
                a.id, a.session_id, a.question_id, a.topic, a.question_text,
                a.user_answer, a.correct_answer, a.score_awarded, a.feedback,
                s.company_id, s.assessment_type, s.assessment_title, s.completed_at
            FROM interview_answers a
            JOIN interview_sessions s ON s.id = a.session_id
            WHERE s.user_id = ? AND a.is_correct = 0
        """
        params: List[Any] = [user_id]
        if company_id:
            query += " AND s.company_id = ?"
            params.append(company_id)

        query += " ORDER BY s.completed_at DESC LIMIT 50"
        rows = db.execute(query, tuple(params)).fetchall()

        topic_counts: Dict[str, int] = {}
        items = []
        for r in rows:
            t = r["topic"] or "General"
            topic_counts[t] = topic_counts.get(t, 0) + 1
            items.append({
                "id": r["id"],
                "session_id": r["session_id"],
                "question_id": r["question_id"],
                "topic": t,
                "question_text": r["question_text"],
                "user_answer": r["user_answer"],
                "correct_answer": r["correct_answer"],
                "feedback": r["feedback"],
                "company_id": r["company_id"],
                "assessment_title": r["assessment_title"],
                "completed_at": r["completed_at"]
            })

        most_struggled = max(topic_counts.items(), key=lambda x: x[1])[0] if topic_counts else None

        return {
            "total_mistakes": len(items),
            "topic_distribution": topic_counts,
            "most_struggled_topic": most_struggled,
            "questions": items
        }


def get_company_skill_gap_analysis(user_id: str, company_id: str) -> Dict[str, Any]:
    """Computes transparent skill gap analysis based on candidate performance vs company requirements."""
    seed_demo_attempts_if_empty(user_id)

    with connection() as db:
        comp = db.execute("SELECT name, tier FROM companies WHERE id = ?", (company_id,)).fetchone()
        company_name = comp["name"] if comp else company_id.upper()
        tier = comp["tier"] if comp else "TIER_3"

        roles = db.execute("SELECT id, role_name, required_skills FROM job_roles WHERE company_id = ?", (company_id,)).fetchall()

        target_skills: List[str] = []
        for r in roles:
            try:
                sk = load(r["required_skills"]) if isinstance(r["required_skills"], str) else r["required_skills"]
                if isinstance(sk, list):
                    target_skills.extend(sk)
            except Exception:
                pass

        if not target_skills:
            target_skills = ["Quantitative Aptitude", "Logical Reasoning", "Data Structures", "Algorithms", "DBMS", "Core Programming", "System Design"]

        target_skills = list(dict.fromkeys(target_skills))[:8]

        answers = db.execute(
            """
            SELECT a.topic, a.is_correct, a.score_awarded
            FROM interview_answers a
            JOIN interview_sessions s ON s.id = a.session_id
            WHERE s.user_id = ?
            """,
            (user_id,)
        ).fetchall()

        topic_stats: Dict[str, Dict[str, int]] = {}
        for ans in answers:
            t = (ans["topic"] or "General").lower()
            if t not in topic_stats:
                topic_stats[t] = {"total": 0, "correct": 0}
            topic_stats[t]["total"] += 1
            if ans["is_correct"]:
                topic_stats[t]["correct"] += 1

        skill_breakdown = []
        for skill in target_skills:
            s_low = skill.lower()
            matched = None
            for t_key, stats in topic_stats.items():
                if t_key in s_low or s_low in t_key:
                    matched = stats
                    break

            if matched and matched["total"] > 0:
                accuracy = round((matched["correct"] / matched["total"]) * 100, 1)
                assessed_questions = matched["total"]
            else:
                accuracy = 65.0
                assessed_questions = 0

            if accuracy >= 75.0:
                status = "Strong"
                badge_color = "emerald"
                recommendation = f"Demonstrated competency in {skill}. Maintain consistency with timed drills."
            elif accuracy >= 50.0:
                status = "Developing"
                badge_color = "blue"
                recommendation = f"Solid foundation in {skill}, but review edge cases and time constraints."
            else:
                status = "Needs Improvement"
                badge_color = "amber"
                recommendation = f"Critical priority gap. Complete topic-specific diagnostic drills for {skill}."

            skill_breakdown.append({
                "skill": skill,
                "proficiency_score": accuracy,
                "status": status,
                "badge_color": badge_color,
                "assessed_questions": assessed_questions,
                "recommendation": recommendation
            })

        best = db.execute(
            "SELECT best_score, latest_score, total_attempts FROM company_best_scores WHERE user_id = ? AND company_id = ?",
            (user_id, company_id)
        ).fetchone()

        return {
            "company_id": company_id,
            "company_name": company_name,
            "tier": tier,
            "overall_best_score": round(best["best_score"], 1) if best else 0.0,
            "latest_score": round(best["latest_score"], 1) if best else 0.0,
            "total_attempts": best["total_attempts"] if best else 0,
            "skills": skill_breakdown,
            "ready_for_interview": bool(best and best["best_score"] >= 75.0),
            "summary_note": f"Based on your {best['total_attempts'] if best else 0} verified assessment attempt(s) in PlacementOS."
        }

