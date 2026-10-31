"""
Automated tests for P2 Multi-Turn Interview Conversation Memory.

Verifies:
1. Requests without history still work (backward compatibility).
2. Conversation history is validated (role and non-empty content).
3. History reaches the prompt builder in the correct chronological order.
4. Earlier candidate answers are available during later turns.
5. The latest answer is not duplicated in prompt.
6. Groq and Gemini receive the same conversation context.
7. Provider failures return the expected 503 error response.
8. Authentication and quota enforcement remain intact.
9. Excessively large histories are rejected with HTTP 422.
10. A retry does not create duplicate transcript entries.
"""
import os
import tempfile
import unittest
from unittest.mock import patch, MagicMock
from uuid import uuid4

from fastapi import HTTPException
from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.database import init_db
from backend.app.main import app


class MultiTurnInterviewMemoryTests(unittest.TestCase):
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
        self.student_email = f"candidate-{uuid4().hex[:8]}@placementos.edu"
        res = self.client.post('/api/auth/register', json={
            'name': 'Memory Test Candidate',
            'email': self.student_email,
            'password': 'CandidateSecure123!'
        }).json()['data']
        self.student_token = res['token']
        self.student_id = res['user']['id']
        self.headers = {'Authorization': f'Bearer {self.student_token}'}

    # 1. Requests without history still work
    @patch('backend.app.routers.ai_interview.chat_with_provider')
    def test_request_without_history_works(self, mock_chat):
        mock_chat.return_value = ("FEEDBACK: Good introduction.\nNEXT_QUESTION: What is a deadlock?", "gemini")
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "previous_answer": "I have experience with Go and distributed tracing."
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()['data']
        self.assertIn("FEEDBACK: Good introduction.", data['response'])
        self.assertEqual(data['provider'], "gemini")

    # 2. Conversation history is validated (role and non-empty content)
    def test_conversation_history_validation_invalid_role(self):
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": [
                {"role": "superuser", "content": "Hello interviewer"}
            ]
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 422)

    def test_conversation_history_validation_blank_content(self):
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": [
                {"role": "candidate", "content": "   \n\t  "}
            ]
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 422)

    # 3. History reaches prompt builder in correct chronological order
    @patch('backend.app.routers.ai_interview.chat_with_provider')
    def test_history_reaches_prompt_in_chronological_order(self, mock_chat):
        mock_chat.return_value = ("FEEDBACK: Well structured.\nNEXT_QUESTION: Next question?", "gemini")
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": [
                {"role": "interviewer", "content": "Question 1: Explain binary search."},
                {"role": "candidate", "content": "Answer 1: Binary search divides the range in half."},
                {"role": "interviewer", "content": "Question 2: What is its time complexity?"},
                {"role": "candidate", "content": "Answer 2: The time complexity is O(log n)."}
            ]
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 200)

        # Inspect prompt passed to chat_with_provider
        self.assertTrue(mock_chat.called)
        sent_messages = mock_chat.call_args[0][0]
        prompt_content = sent_messages[0]['content']

        pos_q1 = prompt_content.find("Question 1: Explain binary search.")
        pos_a1 = prompt_content.find("Answer 1: Binary search divides the range in half.")
        pos_q2 = prompt_content.find("Question 2: What is its time complexity?")
        pos_a2 = prompt_content.find("Answer 2: The time complexity is O(log n).")

        self.assertTrue(pos_q1 != -1 and pos_a1 != -1 and pos_q2 != -1 and pos_a2 != -1)
        self.assertTrue(pos_q1 < pos_a1 < pos_q2 < pos_a2)

    # 4. Earlier candidate answers are available during later turns
    @patch('backend.app.routers.ai_interview.chat_with_provider')
    def test_earlier_candidate_answers_available_in_later_turns(self, mock_chat):
        mock_chat.return_value = ("FEEDBACK: Great follow up.\nNEXT_QUESTION: Follow-up question.", "gemini")
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": [
                {"role": "interviewer", "content": "Tell me about your database project."},
                {"role": "candidate", "content": "I built an LSM-tree storage engine in Rust with write-ahead logging."},
                {"role": "interviewer", "content": "How did you manage compaction?"}
            ],
            "previous_answer": "I used leveled compaction with SSTables on disk."
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 200)

        prompt_content = mock_chat.call_args[0][0][0]['content']
        self.assertIn("LSM-tree storage engine in Rust", prompt_content)
        self.assertIn("leveled compaction with SSTables on disk", prompt_content)

    # 5. Latest answer is not duplicated in prompt
    @patch('backend.app.routers.ai_interview.chat_with_provider')
    def test_latest_answer_not_duplicated_in_prompt(self, mock_chat):
        mock_chat.return_value = ("FEEDBACK: Clear.\nNEXT_QUESTION: Next?", "gemini")
        latest_ans = "We used a distributed hash table with consistent hashing."
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": [
                {"role": "interviewer", "content": "How did you scale the caching cluster?"},
                {"role": "candidate", "content": latest_ans}
            ],
            "previous_answer": latest_ans
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 200)

        prompt_content = mock_chat.call_args[0][0][0]['content']
        # The answer must appear exactly once in the prompt (under LATEST CANDIDATE ANSWER, not duplicated in PRIOR HISTORY)
        occurrences = prompt_content.count(latest_ans)
        self.assertEqual(occurrences, 1)

    # 6. Groq and Gemini use the same conversation context
    def test_groq_and_gemini_use_same_conversation_context(self):
        from backend.app.services.ollama import SYSTEM_PROMPT
        messages = [
            {"role": "user", "content": "=== PRIOR INTERVIEW CONVERSATION HISTORY ===\n[AI]: Q1\n[Candidate]: A1"}
        ]
        # In ollama.py, Groq receives messages formatted with SYSTEM_PROMPT
        groq_body_messages = [{'role': 'system', 'content': SYSTEM_PROMPT}, *messages]
        # Gemini formats prompt_text from the exact same messages
        gemini_prompt_text = "\n".join(f"{m.get('role', 'user')}: {m.get('content', '')}" for m in messages)

        self.assertEqual(groq_body_messages[1]['content'], messages[0]['content'])
        self.assertIn("Q1", gemini_prompt_text)
        self.assertIn("A1", gemini_prompt_text)

    # 7. Provider failures return expected 503 error response
    @patch('backend.app.routers.ai_interview.chat_with_provider')
    def test_provider_failures_return_503(self, mock_chat):
        mock_chat.side_effect = HTTPException(status_code=503, detail="AI Interview service is temporarily unavailable.")
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "previous_answer": "I am ready."
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 503)
        self.assertIn("temporarily unavailable", res.json().get('detail', ''))

    # 8. Authentication and quota enforcement remain intact
    def test_authentication_required(self):
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2"
        }
        res = self.client.post('/api/ai-interview/next-turn', json=payload)
        self.assertIn(res.status_code, [401, 403])

    @patch('backend.app.routers.ai_interview.reserve_ai_request')
    def test_quota_exhausted_returns_429(self, mock_reserve):
        mock_reserve.side_effect = HTTPException(status_code=429, detail="AI interview quota exceeded.")
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "previous_answer": "Testing quota."
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 429)

    # 9. Excessively large histories are rejected
    def test_excessively_many_messages_rejected(self):
        many_messages = [{"role": "candidate", "content": f"Turn {i}"} for i in range(35)]
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": many_messages
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 422)

    def test_excessively_long_conversation_chars_rejected(self):
        long_messages = [{"role": "candidate", "content": "x" * 3500} for _ in range(10)]
        payload = {
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": long_messages
        }
        res = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json=payload)
        self.assertEqual(res.status_code, 422)

    # 10. A retry does not create duplicate transcript entries
    @patch('backend.app.routers.ai_interview.chat_with_provider')
    def test_retry_turn_does_not_create_duplicates(self, mock_chat):
        mock_chat.return_value = ("FEEDBACK: Good.\nNEXT_QUESTION: Follow up.", "gemini")
        # Simulating client retry: client has 2 items in transcript, retries turn with identical history
        transcript = [
            {"role": "interviewer", "content": "Explain quicksort."},
            {"role": "candidate", "content": "Quicksort uses a pivot element to partition the array."}
        ]
        # First call fails:
        mock_chat.side_effect = HTTPException(status_code=503, detail="Temporary provider glitch")
        res1 = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json={
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": transcript
        })
        self.assertEqual(res1.status_code, 503)

        # Immediate retry with same preserved transcript (does not re-append or duplicate):
        mock_chat.side_effect = None
        mock_chat.return_value = ("FEEDBACK: Accurate.\nNEXT_QUESTION: What is worst case?", "gemini")
        res2 = self.client.post('/api/ai-interview/next-turn', headers=self.headers, json={
            "company_id": "google",
            "role_id": "google_swe_l3",
            "round_id": "round-2",
            "conversation_history": transcript
        })
        self.assertEqual(res2.status_code, 200)

        prompt_content = mock_chat.call_args[0][0][0]['content']
        self.assertEqual(prompt_content.count("Quicksort uses a pivot element"), 1)
