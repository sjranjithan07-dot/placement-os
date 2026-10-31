"""
Automated test suite for P3/P4: Topic-Specific Interview Scoring.

Verifies:
1. Different answers produce different topic scores.
2. Evidence corresponds to submitted answers.
3. Missing answers are handled correctly.
4. Overall score matches the documented weighting calculation.
5. Invalid AI-generated JSON is rejected safely.
6. AI provider failure activates documented fallback.
7. Scores remain within 0-100.
8. HR and technical rounds use appropriate evaluation criteria.
9. Existing saved attempts remain readable.
10. Authentication and attempt persistence continue working.
"""
import json
import os
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

from fastapi import HTTPException
from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.database import init_db, connection, dump, load
from backend.app.main import app
from backend.app.services.interview_evaluator import (
    evaluate_interview_submission,
    calculate_deterministic_topic_scores,
    evaluate_with_ai
)


class TopicSpecificScoringTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_db = tempfile.NamedTemporaryFile(suffix='.db', delete=False)
        cls.temp_db.close()
        object.__setattr__(settings, 'database_path', cls.temp_db.name)
        object.__setattr__(settings, 'database_url', '')
        init_db()
        cls.client = TestClient(app)

    @classmethod
    def tearDownClass(cls):
        cls.client.close()
        if os.path.exists(cls.temp_db.name):
            try:
                os.unlink(cls.temp_db.name)
            except OSError:
                pass

    def setUp(self):
        self.student_email = f"scoring-candidate-{uuid4().hex[:8]}@placementos.edu"
        res = self.client.post('/api/auth/register', json={
            'name': 'Scoring Test Candidate',
            'email': self.student_email,
            'password': 'SecureCandidatePassword123!'
        }).json()['data']
        self.student_token = res['token']
        self.student_id = res['user']['id']
        self.headers = {'Authorization': f'Bearer {self.student_token}'}

        # Add resume so journey rounds are unlocked
        with connection() as db:
            db.execute(
                "INSERT INTO resumes VALUES (?,?,?,?,?,?)",
                (str(uuid4()), self.student_id, "resume.pdf", "Python, DSA, Algorithms, Trees, Tries", dump({}), "2026-10-15T10:00:00")
            )

    # 1. Different answers produce different topic scores
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_different_answers_produce_different_topic_scores(self, mock_chat):
        mock_chat.side_effect = Exception("Deterministic test fallback")
        topics = ["Binary Trees", "Tries", "Complexity Analysis"]
        # Answer heavily discusses binary tree traversals and O(N) complexity, but does not mention tries
        answers = [
            "We used a recursive depth-first search on the binary tree to visit every root and child node.",
            "The worst-case time complexity is O(N) with O(H) auxiliary space on the recursion call stack."
        ]
        overall, topic_scores, details, method = evaluate_interview_submission(
            company_name="Google",
            role_name="Software Engineer",
            round_name="Technical Screen 1",
            round_type="technical_interview",
            topics=topics,
            answers=answers
        )
        # Binary Trees and Complexity Analysis should score noticeably higher than Tries
        self.assertGreater(topic_scores["Binary Trees"], topic_scores["Tries"])
        self.assertGreater(topic_scores["Complexity Analysis"], topic_scores["Tries"])
        # Topics must not all have the exact same score
        unique_scores = set(topic_scores.values())
        self.assertGreater(len(unique_scores), 1)

    # 2. Evidence corresponds to submitted answers
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_evidence_corresponds_to_submitted_answers(self, mock_chat):
        mock_chat.side_effect = Exception("Deterministic test fallback")
        topics = ["Dynamic Programming", "Complexity Analysis"]
        unique_phrase = "We used a memoization array to cache overlapping subproblems and avoid duplicate computations."
        answers = [
            unique_phrase,
            "The time complexity drops from exponential to O(N*M) with O(N) space."
        ]
        overall, topic_scores, details, method = evaluate_interview_submission(
            company_name="Google",
            role_name="Software Engineer",
            round_name="Technical Screen",
            round_type="technical_interview",
            topics=topics,
            answers=answers
        )
        dp_detail = next(item for item in details if item["topic_name"] == "Dynamic Programming")
        self.assertIn("memoization array to cache overlapping subproblems", dp_detail["evidence"])

    # 3. Missing answers are handled correctly
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_missing_answers_handled_correctly(self, mock_chat):
        mock_chat.side_effect = Exception("Deterministic test fallback")
        topics = ["Binary Trees", "Tries"]
        answers = ["", "   "]
        overall, topic_scores, details, method = evaluate_interview_submission(
            company_name="Google",
            role_name="Software Engineer",
            round_name="Technical Screen",
            round_type="technical_interview",
            topics=topics,
            answers=answers
        )
        self.assertEqual(overall, 0)
        for detail in details:
            self.assertEqual(detail["score"], 0)
            self.assertEqual(detail["questions_answered"], 0)
            self.assertIn("No answer provided", detail["evidence"])

    # 4. Overall score matches documented weighting calculation
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_overall_score_matches_documented_weighting(self, mock_chat):
        mock_chat.side_effect = Exception("Deterministic test fallback")
        topics = ["Topic A", "Topic B", "Topic C", "Topic D"]
        answers = ["We implemented a scalable microservice with Redis caching and asynchronous queues."]
        overall, topic_scores, details, method = evaluate_interview_submission(
            company_name="Amazon",
            role_name="SDE-1",
            round_name="Technical",
            round_type="technical_interview",
            topics=topics,
            answers=answers
        )
        expected_score = int(round(sum(topic_scores.values()) / len(topic_scores)))
        self.assertEqual(overall, expected_score)

    # 5. Invalid AI-generated JSON is rejected safely
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_invalid_ai_generated_json_rejected_safely(self, mock_chat):
        # AI returns non-JSON or broken text
        mock_chat.return_value = ("I cannot format this as JSON: Here are some bullet points.", "gemini")
        topics = ["System Design", "Concurrency & Performance"]
        answers = ["We designed a distributed locking mechanism using Redis redlock to prevent race conditions."]

        overall, topic_scores, details, method = evaluate_interview_submission(
            company_name="Google",
            role_name="SWE",
            round_name="Round 2",
            round_type="technical_interview",
            topics=topics,
            answers=answers
        )
        # Must fall back gracefully to deterministic rubric
        self.assertEqual(method, "deterministic_rubric")
        self.assertEqual(len(details), 2)
        self.assertTrue(0 <= overall <= 100)

    # 6. AI provider failure activates documented fallback
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_ai_provider_failure_activates_fallback(self, mock_chat):
        mock_chat.side_effect = HTTPException(status_code=503, detail="Cloud models down")
        topics = ["Binary Trees", "Complexity Analysis"]
        answers = ["Binary search tree insert operation maintains the BST invariant in O(log n) average time."]

        overall, topic_scores, details, method = evaluate_interview_submission(
            company_name="Google",
            role_name="SWE",
            round_name="Round 2",
            round_type="technical_interview",
            topics=topics,
            answers=answers
        )
        self.assertEqual(method, "deterministic_rubric")
        self.assertGreater(overall, 0)
        self.assertIn("Binary Trees", topic_scores)

    # 7. Scores remain within 0-100
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_scores_remain_within_0_to_100(self, mock_chat):
        mock_chat.return_value = (json.dumps({
            "topics": [
                {"topic_name": "Algorithms", "score": 85, "strengths": ["Clean logic"], "improvements": ["Edge cases"], "evidence": "Tested algorithms"},
                {"topic_name": "Architecture", "score": 75, "strengths": ["Clear design"], "improvements": ["Scale"], "evidence": "Used Redis"},
                {"topic_name": "Communication", "score": 80, "strengths": ["Concise"], "improvements": ["Pacing"], "evidence": "Clear explanation"}
            ]
        }), "gemini")
        topics = ["Algorithms", "Architecture", "Communication"]
        test_answer_sets = [
            ["a"],
            ["Very brief."],
            ["A" * 2000],
            ["We built an enterprise distributed cluster handling 100k QPS with 99.99% availability and low p99 latency."]
        ]
        for answers in test_answer_sets:
            overall, topic_scores, details, method = evaluate_interview_submission(
                company_name="Google",
                role_name="SWE",
                round_name="Round 2",
                round_type="technical_interview",
                topics=topics,
                answers=answers
            )
            self.assertTrue(0 <= overall <= 100)
            for item in details:
                self.assertTrue(0 <= item["score"] <= 100)

    # 8. HR and technical rounds use appropriate evaluation criteria
    @patch('backend.app.services.interview_evaluator.chat_with_provider')
    def test_hr_and_technical_rounds_use_appropriate_criteria(self, mock_chat):
        # Force deterministic fallback so criteria rules are verified directly
        mock_chat.side_effect = HTTPException(status_code=503, detail="Offline")
        behavioral_answers = [
            "In my previous project, our team faced a tight deadline (Situation). My task was to coordinate the backend tasks (Task). I prioritized critical path APIs and resolved a blocker with a peer (Action). As a result, we delivered the sprint on schedule (Result)."
        ]
        hr_topics = ["Behavioral / Culture Fit", "Career Intent"]
        _, hr_scores, _, _ = evaluate_interview_submission(
            company_name="Google",
            role_name="Software Engineer",
            round_name="HR & Behavioral Round",
            round_type="hr",
            topics=hr_topics,
            answers=behavioral_answers
        )
        # STAR format should score very strongly in HR round
        self.assertGreaterEqual(hr_scores["Behavioral / Culture Fit"], 75)

    # 9. Existing saved attempts remain readable (backward compatibility)
    def test_existing_saved_attempts_remain_readable(self):
        legacy_attempt_id = str(uuid4())
        legacy_breakdown = {
            "topic_scores": {"Core DSA": 78},
            "time_seconds": 600,
            "performance_band": "GOOD"
        }
        with connection() as db:
            db.execute(
                "INSERT INTO attempts VALUES (?,?,?,?,?,?,?,?,?,?)",
                (
                    legacy_attempt_id,
                    self.student_id,
                    "google",
                    "google_swe_l3",
                    "round-2",
                    1,
                    78,
                    "PASS",
                    dump(legacy_breakdown),
                    "2026-10-15T10:00:00"
                )
            )
            row = db.execute("SELECT * FROM attempts WHERE id=?", (legacy_attempt_id,)).fetchone()
            loaded = load(row['breakdown'])
            self.assertEqual(loaded['topic_scores']['Core DSA'], 78)
            # Older records don't have topic_details; getter safely returns default
            self.assertEqual(loaded.get('topic_details', []), [])

    # 10. Authentication, quotas, and attempt persistence continue working
    def test_authentication_and_attempt_persistence(self):
        # 1. Unauthenticated request rejected
        unauth_res = self.client.post('/api/ai-interview/complete', json={
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-1",
            "answers": ["We implemented an AVL tree with rotation logic to maintain balance in O(log n)."]
        })
        self.assertIn(unauth_res.status_code, [401, 403])

        # 2. Authenticated completion persists topic details
        auth_res = self.client.post('/api/ai-interview/complete', headers=self.headers, json={
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-1",
            "answers": [
                "We implemented a self-balancing AVL binary tree with left and right rotations.",
                "The height is kept strictly logarithmic, ensuring O(log n) lookups and insertions."
            ],
            "time_seconds": 450
        })
        self.assertEqual(auth_res.status_code, 200)
        data = auth_res.json()["data"]

        # Validate response contract
        self.assertIn("score", data)
        self.assertIn("topic_scores", data)
        self.assertIn("topic_details", data)
        self.assertIn("evaluation_method", data)
        self.assertGreater(len(data["topic_details"]), 0)

        # Check DB persistence
        with connection() as db:
            row = db.execute(
                "SELECT * FROM attempts WHERE user_id=? AND company_id=? ORDER BY created_at DESC LIMIT 1",
                (self.student_id, "google")
            ).fetchone()
            self.assertIsNotNone(row)
            breakdown = load(row['breakdown'])
            self.assertIn("topic_details", breakdown)
            self.assertEqual(len(breakdown["topic_details"]), len(data["topic_details"]))

    # 11. Unasked topics are marked NOT_ASSESSED and do NOT lower overall score
    def test_unasked_topics_do_not_lower_overall_score(self):
        blueprint_topics = ["Binary Trees", "Dynamic Programming", "System Design", "Operating Systems"]
        # Only Binary Trees and Dynamic Programming were asked
        questions_asked = [
            "How do you implement binary tree level order traversal using a queue?",
            "Explain how memoization in dynamic programming eliminates overlapping subproblems."
        ]
        answers = [
            "We use a breadth-first search with a FIFO queue to visit each node level by level, processing left and right children.",
            "Dynamic programming stores optimal solutions in a cache table to achieve O(N) time instead of exponential branch calls."
        ]

        overall_score, topic_scores, topic_details, method = evaluate_interview_submission(
            company_name="Google",
            role_name="Software Engineer",
            round_name="Technical Screen",
            round_type="technical_interview",
            topics=blueprint_topics,
            answers=answers,
            questions=questions_asked
        )

        detail_by_name = {t["topic_name"]: t for t in topic_details}

        # Asked topics should be ASSESSED with high scores
        self.assertEqual(detail_by_name["Binary Trees"]["status"], "ASSESSED")
        self.assertTrue(detail_by_name["Binary Trees"]["is_eligible"])
        self.assertGreaterEqual(detail_by_name["Binary Trees"]["score"], 70)

        self.assertEqual(detail_by_name["Dynamic Programming"]["status"], "ASSESSED")
        self.assertTrue(detail_by_name["Dynamic Programming"]["is_eligible"])
        self.assertGreaterEqual(detail_by_name["Dynamic Programming"]["score"], 70)

        # Unasked topics must be NOT_ASSESSED, is_eligible: False, score: None
        self.assertEqual(detail_by_name["System Design"]["status"], "NOT_ASSESSED")
        self.assertFalse(detail_by_name["System Design"]["is_eligible"])
        self.assertIsNone(detail_by_name["System Design"]["score"])

        self.assertEqual(detail_by_name["Operating Systems"]["status"], "NOT_ASSESSED")
        self.assertFalse(detail_by_name["Operating Systems"]["is_eligible"])
        self.assertIsNone(detail_by_name["Operating Systems"]["score"])

        # Crucial check: overall score must NOT be dragged down to ~35-40 by dividing by 4 topics!
        # It must be calculated across the 2 eligible assessed topics only.
        self.assertGreaterEqual(overall_score, 70)

    # 12. Asked but unanswered topics are marked UNANSWERED, receive 0, and lower overall score
    def test_asked_but_unanswered_topic_scores_zero_and_lowers_score(self):
        blueprint_topics = ["Binary Trees", "Dynamic Programming"]
        questions_asked = [
            "How do you implement binary tree level order traversal?",
            "Explain how memoization in dynamic programming works."
        ]
        # Candidate answered Binary Trees well, but left DP completely unanswered
        answers = [
            "We use a breadth-first search with a FIFO queue to visit each node level by level in O(N) time.",
            ""  # Unanswered
        ]

        overall_score, topic_scores, topic_details, method = evaluate_interview_submission(
            company_name="Google",
            role_name="Software Engineer",
            round_name="Technical Screen",
            round_type="technical_interview",
            topics=blueprint_topics,
            answers=answers,
            questions=questions_asked
        )

        detail_by_name = {t["topic_name"]: t for t in topic_details}

        self.assertEqual(detail_by_name["Binary Trees"]["status"], "ASSESSED")
        self.assertGreaterEqual(detail_by_name["Binary Trees"]["score"], 70)

        # Unanswered topic must receive 0 and be eligible (penalized)
        self.assertEqual(detail_by_name["Dynamic Programming"]["status"], "UNANSWERED")
        self.assertTrue(detail_by_name["Dynamic Programming"]["is_eligible"])
        self.assertEqual(detail_by_name["Dynamic Programming"]["score"], 0)

        # Overall score should be average of ~80 and 0 => around 40-45 (heavily penalized per policy)
        self.assertLess(overall_score, 55)

    # 13. Completion endpoint reports assessed, unanswered, and unassessed topics separately
    def test_categorized_topics_reported_separately_in_api(self):
        auth_res = self.client.post('/api/ai-interview/complete', headers=self.headers, json={
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-1",
            "questions": [
                "Walk me through binary trees and traversal algorithms."
            ],
            "answers": [
                "We use depth first search or breadth first search with a queue to traverse binary tree nodes."
            ],
            "time_seconds": 300
        })
        self.assertEqual(auth_res.status_code, 200)
        data = auth_res.json()["data"]

        self.assertIn("assessed_topics", data)
        self.assertIn("unanswered_topics", data)
        self.assertIn("unassessed_topics", data)

        # Check structure
        for assessed in data["assessed_topics"]:
            self.assertEqual(assessed["status"], "ASSESSED")
            self.assertIsNotNone(assessed["score"])

        for unassessed in data["unassessed_topics"]:
            self.assertEqual(unassessed["status"], "NOT_ASSESSED")
            self.assertIsNone(unassessed["score"])

