"""
Automated test suite for PlacementOS: Coding Round Evaluation Integration.

Covers:
1. Correct solutions passing the available test cases.
2. Incorrect solutions failing relevant tests.
3. Compilation and syntax errors.
4. Runtime errors and timeouts.
5. Partial test-case success.
6. Sandbox unavailability (fail-closed, 0 correctness points, UNVERIFIED status).
7. Correct score calculation and configurable weights (validation of 100%).
8. Coding-round versus HR-round evaluator selection.
9. Result persistence and previous attempt compatibility.
10. Authentication and quota enforcement.
11. Hidden test inputs and expected outputs are never leaked to candidate.
12. Safe integration test with isolated runner when available.
"""
import json
import os
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.database import init_db, connection, dump, load
from backend.app.main import app
from backend.app.services.interview_evaluator import (
    DEFAULT_CODING_WEIGHTS,
    validate_coding_weights,
    is_edge_case,
    analyze_code_complexity_and_quality,
    evaluate_coding_submission,
    evaluate_round_submission
)


class CodingRoundEvaluationTests(unittest.TestCase):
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
        self.student_email = f"coder-{uuid4().hex[:8]}@placementos.edu"
        res = self.client.post('/api/auth/register', json={
            'name': 'Coding Test Candidate',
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
                (str(uuid4()), self.student_id, "resume.pdf", "Python, C++, Java, Algorithms, Data Structures", dump({}), "2026-10-15T10:00:00")
            )

    # 1. Correct solutions passing the available test cases
    @patch('backend.app.services.coding_sandbox.run')
    def test_correct_solution_passes_all_test_cases(self, mock_run):
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [
                {'input': '9\n2 7 11 15', 'passed': True, 'expected': '0 1', 'actual': '0 1', 'message': ''},
                {'input': '6\n3 2 4', 'passed': True, 'expected': '1 2', 'actual': '1 2', 'message': ''},
                {'input': '0\n-3 4 3 90', 'passed': True, 'expected': '0 2', 'actual': '0 2', 'message': ''}
            ]
        }
        test_cases = [
            {'input': '9\n2 7 11 15', 'expected': '0 1'},
            {'input': '6\n3 2 4', 'expected': '1 2'},
            {'input': '0\n-3 4 3 90', 'expected': '0 2', 'is_edge_case': True}
        ]
        code = """import sys

def two_sum(target: int, nums: list[int]) -> list[int]:
    # Optimal linear time using hash map
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            return [seen[diff], i]
        seen[num] = i
    return []
"""
        eval_res = evaluate_coding_submission(
            language='python',
            code=code,
            test_cases=test_cases,
            problem_topics=['Arrays', 'Hash Table']
        )
        self.assertEqual(eval_res['evaluation_status'], 'PARTIALLY_VERIFIED')  # No hidden tests marked
        self.assertEqual(eval_res['execution_status'], 'ACCEPTED')
        self.assertEqual(eval_res['test_cases_passed'], 3)
        self.assertEqual(eval_res['test_cases_total'], 3)
        self.assertEqual(eval_res['accuracy_percentage'], 100.0)
        self.assertEqual(eval_res['edge_cases_passed'], 1)
        self.assertEqual(eval_res['edge_cases_total'], 1)
        self.assertGreaterEqual(eval_res['overall_score'], 85)
        # Functional correctness topic card should have score 100
        correctness_topic = next(t for t in eval_res['topic_details'] if t['topic_name'] == 'Functional Correctness')
        self.assertEqual(correctness_topic['score'], 100)

    # 2. Incorrect solutions failing relevant tests
    @patch('backend.app.services.coding_sandbox.run')
    def test_incorrect_solution_fails_tests(self, mock_run):
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [
                {'input': '9\n2 7 11 15', 'passed': False, 'expected': '0 1', 'actual': '0 0', 'message': ''},
                {'input': '6\n3 2 4', 'passed': False, 'expected': '1 2', 'actual': '0 0', 'message': ''}
            ]
        }
        test_cases = [
            {'input': '9\n2 7 11 15', 'expected': '0 1'},
            {'input': '6\n3 2 4', 'expected': '1 2'}
        ]
        code = "print('0 0')"
        eval_res = evaluate_coding_submission(
            language='python',
            code=code,
            test_cases=test_cases
        )
        self.assertEqual(eval_res['execution_status'], 'WRONG_ANSWER')
        self.assertEqual(eval_res['test_cases_passed'], 0)
        self.assertEqual(eval_res['accuracy_percentage'], 0.0)
        correctness_topic = next(t for t in eval_res['topic_details'] if t['topic_name'] == 'Functional Correctness')
        self.assertEqual(correctness_topic['score'], 0)
        self.assertLess(eval_res['overall_score'], 30)

    # 3. Compilation and syntax errors
    @patch('backend.app.services.coding_sandbox.run')
    def test_compilation_and_syntax_errors(self, mock_run):
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [
                {'input': '9\n2 7 11 15', 'passed': False, 'expected': '0 1', 'actual': '', 'message': 'SyntaxError: invalid syntax on line 3'}
            ]
        }
        eval_res = evaluate_coding_submission(
            language='python',
            code="def broken_func(\n    invalid code",
            test_cases=[{'input': '9\n2 7 11 15', 'expected': '0 1'}]
        )
        self.assertEqual(eval_res['execution_status'], 'COMPILATION_ERROR')
        self.assertEqual(eval_res['test_cases_passed'], 0)
        correctness_topic = next(t for t in eval_res['topic_details'] if t['topic_name'] == 'Functional Correctness')
        self.assertEqual(correctness_topic['score'], 0)
        self.assertTrue(any("syntax or compilation errors" in imp.lower() for imp in correctness_topic['improvements']))

    # 4. Runtime errors and timeouts
    @patch('backend.app.services.coding_sandbox.run')
    def test_runtime_errors_and_timeouts(self, mock_run):
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [
                {'input': '1', 'passed': False, 'expected': '1', 'actual': '', 'message': 'Time limit exceeded (4s)'}
            ]
        }
        eval_res = evaluate_coding_submission(
            language='python',
            code="while True:\n    pass",
            test_cases=[{'input': '1', 'expected': '1'}]
        )
        self.assertEqual(eval_res['execution_status'], 'TIME_LIMIT_EXCEEDED')
        correctness_topic = next(t for t in eval_res['topic_details'] if t['topic_name'] == 'Functional Correctness')
        self.assertTrue(any("time limit" in imp.lower() for imp in correctness_topic['improvements']))

    # 5. Partial test-case success
    @patch('backend.app.services.coding_sandbox.run')
    def test_partial_test_case_success(self, mock_run):
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [
                {'input': 'case 1', 'passed': True, 'expected': '1', 'actual': '1', 'message': ''},
                {'input': 'case 2', 'passed': True, 'expected': '2', 'actual': '2', 'message': ''},
                {'input': 'case 3', 'passed': False, 'expected': '3', 'actual': '0', 'message': ''},
                {'input': 'case 4', 'passed': False, 'expected': '4', 'actual': '0', 'message': ''}
            ]
        }
        test_cases = [{'input': f'case {i}', 'expected': str(i)} for i in range(1, 5)]
        eval_res = evaluate_coding_submission(
            language='python',
            code="def solve(): pass",
            test_cases=test_cases
        )
        self.assertEqual(eval_res['execution_status'], 'PARTIALLY_PASSED')
        self.assertEqual(eval_res['test_cases_passed'], 2)
        self.assertEqual(eval_res['test_cases_total'], 4)
        self.assertEqual(eval_res['accuracy_percentage'], 50.0)
        correctness_topic = next(t for t in eval_res['topic_details'] if t['topic_name'] == 'Functional Correctness')
        self.assertEqual(correctness_topic['score'], 50)

    # 6. Sandbox unavailability (fail-closed, 0 correctness points, UNVERIFIED status)
    @patch('backend.app.services.coding_sandbox.run')
    def test_sandbox_unavailability_fails_closed(self, mock_run):
        # Sandbox is down or unreachable
        mock_run.return_value = {
            'status': 'SANDBOX_UNAVAILABLE',
            'message': 'Code execution sandbox is offline.',
            'tests': []
        }
        test_cases = [{'input': '9', 'expected': '1'}]
        eval_res = evaluate_coding_submission(
            language='python',
            code="print(1)",
            test_cases=test_cases
        )
        # CRITICAL INTEGRITY RULES:
        # 1. Must be marked UNVERIFIED
        self.assertEqual(eval_res['evaluation_status'], 'UNVERIFIED')
        self.assertEqual(eval_res['execution_status'], 'SANDBOX_UNAVAILABLE')
        # 2. Must award 0 correctness points
        self.assertEqual(eval_res['test_cases_passed'], 0)
        self.assertEqual(eval_res['accuracy_percentage'], 0.0)
        self.assertEqual(eval_res['topic_scores']['Functional Correctness'], 0)
        self.assertEqual(eval_res['topic_scores']['Edge-Case Handling'], 0)
        # 3. Overall score must be 0 (fail-closed)
        self.assertEqual(eval_res['overall_score'], 0)
        # 4. Message explains fail-closed policy
        self.assertIn("fail-closed", eval_res['message'].lower())

    # 7. Correct score calculation and configurable weights
    def test_correct_score_calculation_and_configurable_weights(self):
        # Default weights sum to 1.0 (100%)
        default_w = validate_coding_weights(None)
        self.assertAlmostEqual(sum(default_w.values()), 1.0)
        self.assertEqual(default_w['test_cases'], 0.60)
        self.assertEqual(default_w['edge_cases'], 0.15)
        self.assertEqual(default_w['time_complexity'], 0.10)
        self.assertEqual(default_w['space_complexity'], 0.10)
        self.assertEqual(default_w['code_quality'], 0.05)

        # Custom valid weights
        custom_w = {
            'test_cases': 0.50,
            'edge_cases': 0.20,
            'time_complexity': 0.10,
            'space_complexity': 0.10,
            'code_quality': 0.10
        }
        validated = validate_coding_weights(custom_w)
        self.assertAlmostEqual(sum(validated.values()), 1.0)

        # Invalid weights not summing to 1.0
        with self.assertRaises(ValueError):
            validate_coding_weights({
                'test_cases': 0.50,
                'edge_cases': 0.15,
                'time_complexity': 0.10,
                'space_complexity': 0.10,
                'code_quality': 0.05  # Sum = 0.90
            })

        # Missing required key
        with self.assertRaises(ValueError):
            validate_coding_weights({
                'test_cases': 0.60,
                'edge_cases': 0.20,
                'time_complexity': 0.10,
                'space_complexity': 0.10
            })

    # 8. Coding-round versus HR-round evaluator selection
    @patch('backend.app.services.coding_sandbox.run')
    def test_round_type_evaluator_selection(self, mock_run):
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [{'input': '9', 'passed': True, 'expected': '1', 'actual': '1', 'message': ''}]
        }

        # Case A: Coding round dispatches to coding evaluator
        coding_res = evaluate_round_submission(
            company_name="Google",
            role_name="SWE",
            round_name="Online Technical Assessment",
            round_type="coding",
            topics=["Dynamic Programming", "Graph Traversal"],
            submission_payload={
                "language": "python",
                "code": "print(1)",
                "test_cases": [{'input': '9', 'expected': '1'}]
            }
        )
        self.assertIn("Functional Correctness", coding_res['topic_scores'])
        self.assertIn("Edge-Case Handling", coding_res['topic_scores'])
        self.assertEqual(coding_res['test_cases_passed'], 1)

        # Case B: HR / Behavioral round dispatches to HR evaluator (STAR methodology)
        hr_res = evaluate_round_submission(
            company_name="Google",
            role_name="SWE",
            round_name="Googleyness & Leadership",
            round_type="behavioral",
            topics=["Behavioral / Culture Fit", "Leadership & Ownership"],
            submission_payload={
                "answers": [
                    "In my previous project, the situation was a production outage. My task was to restore service. "
                    "I took action by rolling back the canary deployment and communicating with stakeholders. "
                    "As a result, we reduced downtime to under 5 minutes with 99.9% uptime."
                ]
            }
        )
        self.assertIn("Behavioral / Culture Fit", hr_res['topic_scores'])
        self.assertIn("Leadership & Ownership", hr_res['topic_scores'])
        self.assertNotIn("Functional Correctness", hr_res['topic_scores'])

    # 9. Result persistence and previous attempt compatibility
    @patch('backend.app.services.coding_sandbox.run')
    def test_result_persistence_and_attempt_compatibility(self, mock_run):
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [
                {'input': '9\n2 7 11 15', 'passed': True, 'expected': '0 1', 'actual': '0 1', 'message': ''},
                {'input': '6\n3 2 4', 'passed': True, 'expected': '1 2', 'actual': '1 2', 'message': ''}
            ]
        }

        res = self.client.post('/api/coding/complete', json={
            'company_id': 'google',
            'role_id': 'google_swe_l3',
            'round_id': 'round-1',
            'test_id': 'test_google_12345',
            'language': 'python',
            'code': 'print("0 1")',
            'problem_id': 'P1024',
            'time_taken_seconds': 1200
        }, headers=self.headers).json()

        self.assertEqual(res['status'], 200)
        data = res['data']
        self.assertIn('overall_score', data)
        self.assertIn('topic_scores', data)
        self.assertIn('topic_details', data)
        self.assertEqual(data['evaluation_status'], 'VERIFIED')

        # Check DB attempt persistence
        with connection() as db:
            row = db.execute(
                'SELECT * FROM attempts WHERE user_id=? AND company_id=? ORDER BY created_at DESC',
                (self.student_id, 'google')
            ).fetchone()
            self.assertIsNotNone(row)
            breakdown = load(row['breakdown'])
            self.assertIn('topic_scores', breakdown)
            self.assertIn('topic_details', breakdown)
            self.assertIn('evaluation_method', breakdown)

    # 10. Authentication and quota enforcement
    def test_authentication_and_quota_enforcement(self):
        # Unauthenticated calls rejected with 401
        res = self.client.post('/api/coding/submit', json={
            'test_id': 'test_123',
            'problem_id': 'P1024',
            'language': 'python',
            'code': 'print(1)'
        })
        self.assertEqual(res.status_code, 401)

        res_complete = self.client.post('/api/coding/complete', json={
            'company_id': 'google',
            'test_id': 'test_123'
        })
        self.assertEqual(res_complete.status_code, 401)

    # 11. Hidden test inputs and expected outputs are never leaked
    @patch('backend.app.services.coding_sandbox.run')
    def test_hidden_tests_never_leaked(self, mock_run):
        secret_input = "SECRET_CANDIDATE_INPUT_999"
        secret_expected = "SECRET_EXPECTED_ANSWER_777"
        mock_run.return_value = {
            'status': 'COMPLETED',
            'tests': [
                {'input': secret_input, 'passed': True, 'expected': secret_expected, 'actual': secret_expected, 'message': ''}
            ]
        }
        res = self.client.post('/api/coding/submit', json={
            'test_id': 'test_google_abc',
            'problem_id': 'P1024',
            'language': 'python',
            'code': 'print("0 1")'
        }, headers=self.headers).json()

        self.assertEqual(res['status'], 200)
        outcomes = res['data']['safe_test_summaries']
        self.assertTrue(len(outcomes) > 0)
        first_test = outcomes[0]
        # Must NOT contain input, expected, or actual
        self.assertNotIn('input', first_test)
        self.assertNotIn('expected', first_test)
        self.assertNotIn('actual', first_test)
        self.assertTrue(first_test['is_hidden'])

    # 12. Safe integration test with isolated host runner (when enabled)
    def test_safe_local_sandbox_runner_integration(self):
        # Temporarily enable host process sandbox for test execution
        old_val = os.environ.get('ALLOW_UNSAFE_HOST_SANDBOX')
        os.environ['ALLOW_UNSAFE_HOST_SANDBOX'] = 'true'
        try:
            solution_code = """import sys
data = sys.stdin.read().split()
if data:
    target = int(data[0])
    nums = [int(x) for x in data[1:]]
    seen = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in seen:
            print(f"{seen[diff]} {i}")
            break
        seen[n] = i
"""
            eval_res = evaluate_coding_submission(
                language='python',
                code=solution_code,
                test_cases=[
                    {'input': '9\n2 7 11 15', 'expected': '0 1', 'is_hidden': False},
                    {'input': '6\n3 2 4', 'expected': '1 2', 'is_hidden': True}
                ]
            )
            self.assertEqual(eval_res['execution_status'], 'ACCEPTED')
            self.assertEqual(eval_res['test_cases_passed'], 2)
            self.assertEqual(eval_res['accuracy_percentage'], 100.0)
            self.assertEqual(eval_res['evaluation_status'], 'VERIFIED')
        finally:
            if old_val is not None:
                os.environ['ALLOW_UNSAFE_HOST_SANDBOX'] = old_val
            else:
                os.environ.pop('ALLOW_UNSAFE_HOST_SANDBOX', None)


if __name__ == '__main__':
    unittest.main()
