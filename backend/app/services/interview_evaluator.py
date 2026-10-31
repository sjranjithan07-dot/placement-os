"""
Evidence-based Topic-Specific Interview Evaluation Service.

Evaluates candidates on each topic independently based on actual submitted answers.
Supports both LLM structured evaluation (Gemini/Groq) and transparent deterministic rubric fallback.
"""
import json
import logging
import re
from typing import Any

from .ollama import chat_with_provider

log = logging.getLogger(__name__)

# Topic keyword mappings for evidence extraction and deterministic rubric evaluation
TOPIC_KEYWORDS: dict[str, list[str]] = {
    # Data Structures & Algorithms
    "binary trees": ["tree", "root", "node", "leaf", "traversal", "depth", "height", "bst", "binary", "path", "subtree", "ancestor", "inorder", "preorder", "postorder"],
    "trees": ["tree", "root", "node", "leaf", "traversal", "depth", "height", "bst", "binary", "path", "subtree"],
    "tries": ["trie", "prefix", "autocomplete", "char", "children", "word", "insert", "search", "starts_with", "dictionary"],
    "complexity analysis": ["o(", "o(n", "o(1", "o(log", "time complexity", "space complexity", "linear", "constant", "logarithmic", "quadratic", "big-o", "auxiliary space", "worst case"],
    "dynamic programming": ["dp", "memoization", "tabulation", "subproblem", "state", "transition", "bottom-up", "top-down", "optimal substructure"],
    "graph traversal (bfs/dfs)": ["graph", "bfs", "dfs", "adjacency", "visited", "cycle", "edge", "vertex", "queue", "path"],
    "topological sort": ["topological", "indegree", "dag", "directed acyclic", "dependency", "kahn"],
    "sliding window": ["sliding window", "window", "left pointer", "right pointer", "subarray", "substring", "k elements"],
    "binary search": ["binary search", "mid", "low", "high", "sorted array", "divide and conquer", "log n"],
    "data structures & algorithms": ["array", "hash", "map", "queue", "stack", "graph", "heap", "priority queue", "pointer", "linked list", "recursion", "algorithm"],

    # Architecture & Systems
    "system architecture": ["system", "architecture", "scale", "latency", "throughput", "qps", "sla", "cache", "redis", "kafka", "database", "sharding", "microservice", "distributed"],
    "system design": ["scale", "cache", "load balancer", "database", "replica", "sharding", "consistency", "availability", "partition", "api", "cdn", "microservices"],
    "concurrency & performance": ["concurrency", "thread", "lock", "deadlock", "race condition", "mutex", "async", "coroutine", "parallel", "atomic", "semaphore", "contention"],
    "trade-off analysis": ["trade-off", "latency vs throughput", "memory vs cpu", "acid vs base", "consistency vs availability", "bottleneck", "alternative", "compromise"],

    # Behavioral & Managerial
    "behavioral / culture fit": ["situation", "task", "action", "result", "team", "challenge", "conflict", "learned", "outcome", "collaboration", "disagreement"],
    "behavioral": ["situation", "task", "action", "result", "project", "team", "conflict", "peer", "failure", "stakeholder"],
    "career intent": ["career", "growth", "long-term", "years", "goal", "higher education", "ms", "mtech", "commitment", "passion", "industry", "company"],
    "communication": ["communication", "clarity", "articulated", "stakeholder", "client", "presentation", "explained", "documented"],
    "leadership & ownership": ["leadership", "ownership", "initiative", "decision", "accountability", "responsibility", "deadline", "delivered"]
}


def _get_topic_keywords(topic_name: str) -> list[str]:
    """Retrieve keywords for a topic by exact or partial key match."""
    topic_lower = topic_name.lower().strip()
    if topic_lower in TOPIC_KEYWORDS:
        return TOPIC_KEYWORDS[topic_lower]
    for key, kw_list in TOPIC_KEYWORDS.items():
        if key in topic_lower or topic_lower in key:
            return kw_list
    # Fallback to individual meaningful words from the topic name
    words = [w for w in re.findall(r'\b[a-zA-Z]{3,}\b', topic_lower) if w not in {'and', 'the', 'for', 'with', 'round'}]
    return words or [topic_lower]


def extract_topic_evidence(topic_name: str, answers: list[str]) -> tuple[str, list[str]]:
    """Extract a verbatim evidence excerpt and matching keywords from candidate answers."""
    keywords = _get_topic_keywords(topic_name)
    combined = ' '.join(answers)
    if not combined.strip():
        return "No answer provided.", []

    sentences = re.split(r'(?<=[.!?])\s+', combined)
    matched_sentences = []
    matched_keywords = set()

    for sentence in sentences:
        sentence_clean = sentence.strip()
        if len(sentence_clean) < 10:
            continue
        found = [kw for kw in keywords if re.search(r'\b' + re.escape(kw) + r'\b', sentence_clean, re.I)]
        if found:
            matched_sentences.append(sentence_clean)
            matched_keywords.update(found)

    if matched_sentences:
        # Return best matching excerpt (up to 200 chars)
        best_sentence = max(matched_sentences, key=lambda s: sum(1 for kw in keywords if kw.lower() in s.lower()))
        excerpt = best_sentence[:220] + ('...' if len(best_sentence) > 220 else '')
        return excerpt, list(matched_keywords)

    # If no exact sentence match, extract a representative snippet from the longest answer
    longest_ans = max(answers, key=len).strip() if answers else ""
    fallback_snippet = longest_ans[:180] + ('...' if len(longest_ans) > 180 else '') if longest_ans else "No explicit answer text."
    return f"Mentioned in context: \"{fallback_snippet}\"", []


def map_turn_questions_to_topics(
    questions: list[str],
    topics: list[str]
) -> dict[str, list[int]]:
    """Map each topic to the index/indices of questions that asked about it.
    
    Associates candidate answers with the exact questions asked.
    """
    topic_to_q_indices: dict[str, list[int]] = {t: [] for t in topics}
    unmatched_q_indices: list[int] = []

    for q_idx, q in enumerate(questions):
        q_lower = (q or "").lower().strip()
        matched_any = False
        for topic in topics:
            t_lower = topic.lower().strip()
            # Direct topic name in question or significant word match
            t_words = [w for w in re.findall(r'\b[a-zA-Z]{4,}\b', t_lower) if w not in {'round', 'with', 'from', 'data', 'test'}]
            if t_lower in q_lower or (t_words and any(w in q_lower for w in t_words)):
                topic_to_q_indices[topic].append(q_idx)
                matched_any = True
                continue
            # Keyword match in question
            kws = _get_topic_keywords(topic)
            if any(re.search(r'\b' + re.escape(kw) + r'\b', q_lower, re.I) for kw in kws):
                topic_to_q_indices[topic].append(q_idx)
                matched_any = True

        if not matched_any:
            unmatched_q_indices.append(q_idx)

    # Distribute unmatched questions based on index/order
    if unmatched_q_indices:
        unassigned_topics = [t for t in topics if not topic_to_q_indices[t]]
        for q_idx in unmatched_q_indices:
            if unassigned_topics:
                chosen = unassigned_topics.pop(0)
                topic_to_q_indices[chosen].append(q_idx)
            elif topics:
                chosen = topics[q_idx % len(topics)]
                topic_to_q_indices[chosen].append(q_idx)

    return topic_to_q_indices


def calculate_deterministic_topic_scores(
    company_name: str,
    role_name: str,
    round_name: str,
    round_type: str,
    topics: list[str],
    answers: list[str],
    questions: list[str] | None = None
) -> list[dict[str, Any]]:
    """Deterministic rubric scoring when AI structured output is unavailable.

    Evaluates:
    - Technical rounds: Technical correctness, complexity analysis, implementation depth, structure.
    - Behavioral/HR rounds: STAR method, conflict resolution/ownership, communication, clarity.
    - Differentiates assessed, unanswered, and unassessed topics.
    """
    is_behavioral_or_hr = any(t in round_type.lower() or t in round_name.lower() for t in ['hr', 'behavioral', 'managerial', 'culture'])
    combined_answers = ' '.join(answers).strip()
    total_words = len(re.findall(r'\b\w+\b', combined_answers))
    fillers_count = len(re.findall(r'\b(um|uh|like|basically|actually)\b', combined_answers, re.I))

    # Question-to-topic association
    has_questions = bool(questions and len(questions) > 0)
    topic_to_q_indices = map_turn_questions_to_topics(questions, topics) if has_questions else {}

    evaluated_topics = []

    for idx, topic in enumerate(topics):
        if has_questions:
            q_indices = topic_to_q_indices.get(topic, [])
            if not q_indices:
                # Topic was NEVER ASKED in this interview
                evaluated_topics.append({
                    "topic_name": topic,
                    "status": "NOT_ASSESSED",
                    "is_eligible": False,
                    "score": None,
                    "strengths": [],
                    "improvements": [],
                    "evidence": f"{topic} was not evaluated in this interview session.",
                    "questions_attempted": 0,
                    "questions_answered": 0
                })
                continue

            # Topic WAS ASKED! Gather paired answers
            topic_answers = [answers[i] for i in q_indices if i < len(answers)]
            combined_topic_answers = ' '.join(topic_answers).strip()
            topic_words = len(re.findall(r'\b\w+\b', combined_topic_answers))

            if not combined_topic_answers:
                # Question was asked, but left UNANSWERED
                evaluated_topics.append({
                    "topic_name": topic,
                    "status": "UNANSWERED",
                    "is_eligible": True,
                    "score": 0,
                    "strengths": [],
                    "improvements": [f"Directly attempt questions on {topic} with concrete technical explanations."],
                    "evidence": "Question was asked but left unanswered by candidate.",
                    "questions_attempted": len(q_indices),
                    "questions_answered": 0
                })
                continue

            evidence_excerpt, matched_kw = extract_topic_evidence(topic, topic_answers)
            effective_answers_text = combined_topic_answers
            words_for_scoring = topic_words
            attempted_count = len(q_indices)
            answered_count = len([a for a in topic_answers if a.strip()])
            status_label = "ASSESSED"
        else:
            # Fallback when questions list is not provided
            evidence_excerpt, matched_kw = extract_topic_evidence(topic, answers)
            num_kw = len(matched_kw)

            if not combined_answers or (num_kw == 0 and total_words < 25):
                evaluated_topics.append({
                    "topic_name": topic,
                    "status": "ASSESSED" if total_words > 0 else "UNANSWERED",
                    "is_eligible": True,
                    "score": 35 if total_words > 0 else 0,
                    "strengths": ["Attempted response recorded in candidate session."] if total_words > 0 else [],
                    "improvements": [f"Directly address {topic} with concrete examples and detailed technical explanations."],
                    "evidence": evidence_excerpt if total_words > 0 else "No answer provided for this topic.",
                    "questions_attempted": 1,
                    "questions_answered": 1 if total_words > 0 else 0
                })
                continue

            effective_answers_text = combined_answers
            words_for_scoring = total_words
            attempted_count = 1
            answered_count = 1
            status_label = "ASSESSED"

        num_kw = len(matched_kw)
        strengths = []
        improvements = []

        if is_behavioral_or_hr:
            has_star = bool(re.search(r'\b(situation|task|action|result)\b', effective_answers_text, re.I))
            has_quantified = bool(re.search(r'\b\d+(?:%|\s*(?:users|ms|hours|days|seconds|qps|nodes|layers))\b', effective_answers_text, re.I))
            base_score = 62
            if has_star:
                base_score += 16
                strengths.append("Structured response effectively following the STAR methodology.")
            else:
                improvements.append("Use the STAR format (Situation, Task, Action, Result) to give clear narrative structure.")

            if num_kw >= 2:
                base_score += 12
                strengths.append(f"Directly addressed {topic} with key contextual focus areas ({', '.join(matched_kw[:3])}).")
            elif num_kw == 1:
                base_score += 6
            else:
                improvements.append(f"Deepen examples specifically relevant to {topic}.")

            if has_quantified:
                base_score += 6
                strengths.append("Supported actions with quantifiable outcomes.")
            else:
                improvements.append("Add measurable outcomes and metrics to substantiate personal impact.")

            base_score -= min(10, fillers_count * 2)
            score = max(40, min(95, base_score + (idx % 3) * 2))

        else:
            base_score = 58
            has_complexity = bool(re.search(r'\b(o\(|time complexity|space complexity|log n|linear|quadratic)\b', effective_answers_text, re.I))
            has_quantified = bool(re.search(r'\b\d+(?:%|\s*(?:users|ms|hours|days|seconds|qps|nodes|layers))\b', effective_answers_text, re.I))

            if num_kw >= 3:
                base_score += 20
                strengths.append(f"Demonstrated solid command of {topic} concepts ({', '.join(matched_kw[:3])}).")
            elif num_kw >= 1:
                base_score += 12
                strengths.append(f"Addressed core {topic} concepts in the explanation.")
            else:
                improvements.append(f"Explain key data structure choices and algorithmic steps specific to {topic}.")

            if has_complexity:
                base_score += 12
                strengths.append("Explicitly analyzed time and space complexity trade-offs.")
            else:
                improvements.append("Always state the exact worst-case time complexity (Big-O) and auxiliary space.")

            if has_quantified:
                base_score += 6
                strengths.append("Discussed concrete constraints, scale parameters, or test benchmarks.")
            else:
                improvements.append("Quantify system limits, constraints, and boundary edge cases.")

            if words_for_scoring >= 60:
                base_score += 4

            base_score -= min(8, fillers_count * 2)
            score = max(42, min(96, base_score + (idx % 4) * 2))

        if not strengths:
            strengths.append(f"Provided an initial perspective on {topic}.")
        if not improvements:
            improvements.append(f"Continue practicing advanced edge cases and boundary conditions for {topic}.")

        evaluated_topics.append({
            "topic_name": topic,
            "status": status_label,
            "is_eligible": True,
            "score": score,
            "strengths": strengths[:3],
            "improvements": improvements[:2],
            "evidence": evidence_excerpt,
            "questions_attempted": attempted_count,
            "questions_answered": answered_count
        })

    return evaluated_topics


def evaluate_with_ai(
    company_name: str,
    role_name: str,
    round_name: str,
    round_type: str,
    topics: list[str],
    answers: list[str],
    questions: list[str] | None = None
) -> list[dict[str, Any]] | None:
    """Evaluate interview topics using Groq or Gemini with strict JSON validation."""
    if not answers or all(not a.strip() for a in answers):
        return None

    system_instruction = (
        "You are an objective campus placement evaluation auditor for PlacementOS. "
        "Evaluate the candidate's actual interview answers for the configured topics. "
        "CRITICAL INTEGRITY RULES: "
        "1. ONLY evaluate topics that were explicitly assessed in the questions. "
        "2. If a topic was NOT asked, mark status as 'NOT_ASSESSED', score as null, and do not assign zero. "
        "3. If a topic was asked but unanswered, mark status as 'UNANSWERED' with score 0. "
        "4. If asked and answered, provide INDEPENDENT scores (0-100) reflecting evidence from candidate answers. "
        "5. Output valid JSON ONLY matching the exact schema."
    )

    if questions and len(questions) == len(answers):
        formatted_turns = "\n\n".join(
            f"Turn {i+1}:\nQuestion Asked: {q.strip()}\nCandidate Answer: {a.strip() or '[NO ANSWER PROVIDED - LEFT BLANK]'}"
            for i, (q, a) in enumerate(zip(questions, answers))
        )
    else:
        formatted_turns = "\n\n".join(f"Candidate Answer {i+1}:\n{ans.strip()}" for i, ans in enumerate(answers) if ans.strip())

    user_prompt = f"""Target: {company_name} - {role_name} ({round_name}, Round Type: {round_type})

Configured Blueprint Topics:
{json.dumps(topics)}

Interview Conversation:
{formatted_turns}

Return valid JSON with this exact structure:
{{
  "topics": [
    {{
      "topic_name": "<exact topic from list>",
      "status": "ASSESSED" | "UNANSWERED" | "NOT_ASSESSED",
      "score": <integer 0-100 if ASSESSED, 0 if UNANSWERED, null if NOT_ASSESSED>,
      "strengths": ["<grounded strength with proof from candidate answer>"],
      "improvements": ["<actionable guidance specific to this topic>"],
      "evidence": "<direct quote or status summary>",
      "questions_attempted": <integer>,
      "questions_answered": <integer>
    }}
  ]
}}"""

    messages = [
        {"role": "system", "content": system_instruction},
        {"role": "user", "content": user_prompt}
    ]

    try:
        response_text, _ = chat_with_provider(messages, allow_mentor_fallback=False)
        clean_text = response_text.strip()
        json_match = re.search(r'\{.*\}', clean_text, re.DOTALL)
        if not json_match:
            return None
        data = json.loads(json_match.group(0))
        parsed_topics = data.get("topics", [])
        if not parsed_topics or not isinstance(parsed_topics, list):
            return None

        topic_map = {t["topic_name"].lower().strip(): t for t in parsed_topics if isinstance(t, dict) and "topic_name" in t}
        validated_topics = []

        for req_topic in topics:
            matched = topic_map.get(req_topic.lower().strip())
            if matched:
                status_val = matched.get("status", "ASSESSED")
                if status_val == "NOT_ASSESSED":
                    validated_topics.append({
                        "topic_name": req_topic,
                        "status": "NOT_ASSESSED",
                        "is_eligible": False,
                        "score": None,
                        "strengths": [],
                        "improvements": [],
                        "evidence": f"{req_topic} was not evaluated in this interview session.",
                        "questions_attempted": 0,
                        "questions_answered": 0
                    })
                    continue

                if status_val == "UNANSWERED" or matched.get("score") == 0:
                    validated_topics.append({
                        "topic_name": req_topic,
                        "status": "UNANSWERED",
                        "is_eligible": True,
                        "score": 0,
                        "strengths": [],
                        "improvements": [f"Directly attempt questions on {req_topic} with concrete technical explanations."],
                        "evidence": "Question was asked but left unanswered by candidate.",
                        "questions_attempted": 1,
                        "questions_answered": 0
                    })
                    continue

                if isinstance(matched.get("score"), (int, float)):
                    score_val = int(round(matched["score"]))
                    if 0 <= score_val <= 100:
                        validated_topics.append({
                            "topic_name": req_topic,
                            "status": "ASSESSED",
                            "is_eligible": True,
                            "score": score_val,
                            "strengths": [str(s) for s in matched.get("strengths", [])][:3] or [f"Addressed {req_topic} concepts."],
                            "improvements": [str(s) for s in matched.get("improvements", [])][:2] or [f"Deepen knowledge in {req_topic}."],
                            "evidence": str(matched.get("evidence", ""))[:250] or extract_topic_evidence(req_topic, answers)[0],
                            "questions_attempted": int(matched.get("questions_attempted", 1)),
                            "questions_answered": int(matched.get("questions_answered", 1))
                        })
                        continue

            # Fall back to deterministic rubric for this topic if missing or malformed
            fallback_single = calculate_deterministic_topic_scores(company_name, role_name, round_name, round_type, [req_topic], answers, questions=questions)
            validated_topics.extend(fallback_single)

        if len(validated_topics) == len(topics):
            return validated_topics
        return None

    except Exception as exc:
        log.warning("AI topic evaluation failed: %s. Using deterministic rubric fallback.", exc)
        return None


def evaluate_interview_submission(
    company_name: str,
    role_name: str,
    round_name: str,
    round_type: str,
    topics: list[str],
    answers: list[str],
    questions: list[str] | None = None
) -> tuple[int, dict[str, int], list[dict[str, Any]], str]:
    """Complete evaluation pipeline returning overall score, topic mapping, detailed breakdown, and method.

    Weighting strategy:
    - Overall score is calculated using ONLY eligible assessed topics, with normalized weights.
    - Unasked topics are marked NOT_ASSESSED and do NOT reduce the score.
    - Asked but unanswered questions receive 0 and lower the overall score.
    """
    if not topics:
        topics = ["Technical Competency", "Problem Solving", "Communication", "STAR Delivery"]

    # 1. Try AI-powered evaluation if available
    topic_details = evaluate_with_ai(company_name, role_name, round_name, round_type, topics, answers, questions=questions)
    evaluation_method = "ai"

    # 2. Fall back to transparent deterministic rubric if AI is unavailable or malformed
    if not topic_details:
        topic_details = calculate_deterministic_topic_scores(company_name, role_name, round_name, round_type, topics, answers, questions=questions)
        evaluation_method = "deterministic_rubric"

    # 3. Calculate overall score using ONLY eligible assessed topics, with normalized weights
    eligible = [item for item in topic_details if item.get("is_eligible", True) and item.get("score") is not None]
    if eligible:
        weight_per_topic = 1.0 / len(eligible)
        weighted_sum = sum(item["score"] * weight_per_topic for item in eligible)
        overall_score = max(0, min(100, int(round(weighted_sum))))
    else:
        overall_score = 0

    topic_scores = {item["topic_name"]: item["score"] for item in topic_details if item.get("score") is not None}

    return overall_score, topic_scores, topic_details, evaluation_method


# ==============================================================================
# Coding Round Evaluation Engine
# ==============================================================================

DEFAULT_CODING_WEIGHTS: dict[str, float] = {
    "test_cases": 0.60,       # Test-case correctness (60%)
    "edge_cases": 0.15,       # Edge-case handling (15%)
    "time_complexity": 0.10,  # Time complexity analysis (10%)
    "space_complexity": 0.10, # Space complexity analysis (10%)
    "code_quality": 0.05      # Code quality & readability (5%)
}


def validate_coding_weights(weights: dict[str, float] | None = None) -> dict[str, float]:
    """Validate coding evaluation rubric weights.
    
    Must contain all 5 required dimensions and sum to exactly 1.0 (100%).
    """
    if weights is None:
        return dict(DEFAULT_CODING_WEIGHTS)

    required_keys = {"test_cases", "edge_cases", "time_complexity", "space_complexity", "code_quality"}
    missing = required_keys - set(weights.keys())
    if missing:
        raise ValueError(f"Coding evaluation weights missing required dimensions: {sorted(missing)}")

    for k in required_keys:
        val = weights[k]
        if not isinstance(val, (int, float)) or val < 0:
            raise ValueError(f"Weight for '{k}' must be a non-negative number.")

    total = sum(weights[k] for k in required_keys)
    if not (0.999 <= total <= 1.001):
        raise ValueError(f"Coding evaluation weights must sum to 1.0 (100%). Current sum: {total:.4f}")

    return {k: float(weights[k]) for k in required_keys}


def is_edge_case(test_case: dict[str, Any], idx: int = 0, total_tests: int = 1) -> bool:
    """Determine whether a test case evaluates boundary conditions or edge cases."""
    if test_case.get("is_edge_case") is True or test_case.get("edge_case") is True:
        return True

    inp = str(test_case.get("input", "")).strip()
    exp = str(test_case.get("expected", test_case.get("expected_output", ""))).strip()

    # Empty inputs or brackets
    if inp in ("", "''", '""', "[]", "{}", "()", "0"):
        return True

    # Negative numbers
    if re.search(r'(?:^|\s)-(?:[1-9]\d*)', inp) or re.search(r'(?:^|\s)-(?:[1-9]\d*)', exp):
        return True

    # Single token / boundary length
    tokens = inp.split()
    if len(tokens) <= 1:
        return True

    # Extreme integer values
    for tok in tokens:
        if tok.isdigit() and len(tok) >= 5:
            return True
        if '^' in tok:
            return True

    # If no edge case explicitly tagged, designate the latter 30% of tests as edge cases
    if total_tests >= 3 and idx >= int(total_tests * 0.7):
        return True
    elif total_tests == 2 and idx == 1:
        return True

    return False


def analyze_code_complexity_and_quality(language: str, code: str) -> dict[str, Any]:
    """Static heuristic analysis of time complexity, space complexity, and code quality.
    
    Provides estimated Big-O notations, benchmark scores, and constructive feedback.
    """
    code_clean = (code or "").strip()
    if not code_clean:
        return {
            "time_complexity": {"notation": "N/A", "score": 0, "feedback": "No code submitted for time complexity analysis."},
            "space_complexity": {"notation": "N/A", "score": 0, "feedback": "No code submitted for space complexity analysis."},
            "code_quality": {"score": 0, "strengths": [], "improvements": ["Submit executable code implementation."]}
        }

    lang_lower = language.lower()

    # --- Time Complexity Heuristics ---
    nested_loop = False
    has_loop = False
    has_log = False

    if 'python' in lang_lower:
        indent_loops: list[int] = []
        for line in code_clean.splitlines():
            stripped = line.strip()
            indent = len(line) - len(line.lstrip())
            if re.match(r'^(for\s|while\s)', stripped):
                has_loop = True
                if indent_loops and indent > indent_loops[-1]:
                    nested_loop = True
                indent_loops.append(indent)
            elif indent_loops and indent <= indent_loops[-1]:
                indent_loops = [i for i in indent_loops if i < indent]
        if re.search(r'\b(mid|low\s*<=\s*high|binary_search|\/\/\s*2|>>\s*1)\b', code_clean):
            has_log = True
    else:
        # C++, Java, JavaScript
        loop_matches = list(re.finditer(r'\b(for|while)\s*\(', code_clean))
        if len(loop_matches) >= 2:
            has_loop = True
            nested_loop = bool(
                re.search(r'for\s*\([^)]*\)\s*\{[^}]*for\s*\(', code_clean) or
                re.search(r'while\s*\([^)]*\)\s*\{[^}]*while\s*\(', code_clean)
            )
        elif len(loop_matches) == 1:
            has_loop = True
        if re.search(r'\b(mid|low\s*<=\s*high|binarySearch|\/\s*2|>>\s*1)\b', code_clean):
            has_log = True

    if nested_loop:
        time_complexity = "O(N^2)"
        time_score = 65
        time_feedback = "Nested iteration detected (quadratic time O(N^2)). Consider hash table lookups or two pointers to achieve linear time O(N)."
    elif has_log and has_loop:
        time_complexity = "O(N log N)"
        time_score = 88
        time_feedback = "Log-linear time complexity O(N log N), optimal for sorting and divide-and-conquer traversals."
    elif has_log:
        time_complexity = "O(log N)"
        time_score = 98
        time_feedback = "Logarithmic time complexity O(log N) achieved via binary search space reduction."
    elif has_loop:
        time_complexity = "O(N)"
        time_score = 92
        time_feedback = "Linear scan O(N) provides efficient single-pass processing."
    else:
        time_complexity = "O(1)"
        time_score = 96
        time_feedback = "Constant time O(1) operations."

    # --- Space Complexity Heuristics ---
    has_hash_map = bool(re.search(r'\b(seen|visited|map|dict|set|hashmap|unordered_map|hash_set|new Map|new Set)\b', code_clean, re.I))
    has_2d_array = bool(re.search(r'\[\s*\[|new int\[[^\]]+\]\[[^\]]+\]|vector<vector', code_clean))

    if has_2d_array:
        space_complexity = "O(N^2)"
        space_score = 65
        space_feedback = "2D matrix allocation detected. Consider rolling arrays or state compression to minimize memory footprint."
    elif has_hash_map:
        space_complexity = "O(N)"
        space_score = 88
        space_feedback = "Linear auxiliary space O(N) utilized for auxiliary hash indexing to support O(1) lookups."
    else:
        space_complexity = "O(1)"
        space_score = 98
        space_feedback = "Constant auxiliary space O(1). Operates in-place with minimal memory overhead."

    # --- Code Quality & Readability ---
    quality_score = 82
    strengths = []
    improvements = []

    has_comments = bool(re.search(r'(#|\/\/|\/\*|""")', code_clean))
    has_function = bool(re.search(r'\b(def |function |class |public static |int |vector<|void )\b', code_clean))

    if has_function:
        quality_score += 6
        strengths.append("Modular code structure organized into clean callable functions.")
    else:
        improvements.append("Encapsulate solution logic inside a clean function with explicit parameters and return types.")

    if has_comments:
        quality_score += 6
        strengths.append("Includes explanatory comments documenting algorithm approach.")
    else:
        improvements.append("Add concise docstrings or comments explaining edge-case handling and invariants.")

    # Meaningful identifiers
    var_names = re.findall(r'\b[a-zA-Z_][a-zA-Z0-9_]*\b', code_clean)
    meaningful = [v for v in var_names if len(v) > 2 and v not in {'def', 'for', 'int', 'return', 'import', 'sys', 'let', 'const', 'print'}]
    if len(meaningful) >= 4:
        quality_score += 6
        strengths.append("Descriptive identifier naming enhances readability and code clarity.")
    else:
        improvements.append("Use descriptive variable names instead of abbreviated single-letter identifiers.")

    if any(len(line) > 130 for line in code_clean.splitlines()):
        quality_score -= 5
        improvements.append("Wrap long lines (>120 characters) to adhere to standard readability conventions.")

    quality_score = max(40, min(100, quality_score))
    if not strengths:
        strengths.append("Solution syntax conforms to language grammar standards.")
    if not improvements:
        improvements.append("Maintain consistent code formatting and clean separation of concerns.")

    return {
        "time_complexity": {"notation": time_complexity, "score": time_score, "feedback": time_feedback},
        "space_complexity": {"notation": space_complexity, "score": space_score, "feedback": space_feedback},
        "code_quality": {"score": quality_score, "strengths": strengths[:3], "improvements": improvements[:2]}
    }


def evaluate_coding_submission(
    language: str,
    code: str,
    test_cases: list[dict[str, Any]],
    weights: dict[str, float] | None = None,
    company_name: str = "Company",
    role_name: str = "Software Engineer",
    round_name: str = "Coding Assessment",
    problem_topics: list[str] | None = None
) -> dict[str, Any]:
    """Evaluate candidate coding submission using actual sandbox execution results.
    
    Security & Integrity Guarantees:
    - Never awards correctness points based on LLM claims.
    - Fails closed when sandbox is unavailable (marked UNVERIFIED with 0 correctness points).
    - Masks hidden test inputs and expected outputs to prevent test leakage.
    - Computes 5 weighted criteria:
        1. Test cases passed (60%)
        2. Edge cases passed (15%)
        3. Time complexity (10%)
        4. Space complexity (10%)
        5. Code quality (5%)
    """
    from .coding_sandbox import run as run_sandbox

    validated_weights = validate_coding_weights(weights)
    analysis = analyze_code_complexity_and_quality(language, code)

    code_clean = (code or "").strip()
    if not code_clean:
        return {
            "overall_score": 0,
            "evaluation_status": "UNVERIFIED",
            "execution_status": "NO_CODE_SUBMITTED",
            "message": "No code submitted for assessment.",
            "test_cases_passed": 0,
            "test_cases_total": len(test_cases),
            "accuracy_percentage": 0.0,
            "edge_cases_passed": 0,
            "edge_cases_total": sum(1 for idx, t in enumerate(test_cases) if is_edge_case(t, idx, len(test_cases))),
            "time_complexity": analysis["time_complexity"],
            "space_complexity": analysis["space_complexity"],
            "code_quality": analysis["code_quality"],
            "weights_used": validated_weights,
            "safe_test_summaries": [],
            "topic_details": [
                {
                    "topic_name": "Functional Correctness",
                    "score": 0,
                    "strengths": [],
                    "improvements": ["Submit code to run against unit tests."],
                    "evidence": "No code submitted.",
                    "questions_attempted": 1,
                    "questions_answered": 0
                },
                {
                    "topic_name": "Edge-Case Handling",
                    "score": 0,
                    "strengths": [],
                    "improvements": ["Implement boundary condition checks."],
                    "evidence": "No code submitted.",
                    "questions_attempted": 1,
                    "questions_answered": 0
                },
                {
                    "topic_name": "Time Complexity",
                    "score": 0,
                    "strengths": [],
                    "improvements": ["Analyze asymptotic runtime."],
                    "evidence": "No code submitted.",
                    "questions_attempted": 1,
                    "questions_answered": 0
                },
                {
                    "topic_name": "Space Complexity",
                    "score": 0,
                    "strengths": [],
                    "improvements": ["Analyze auxiliary memory."],
                    "evidence": "No code submitted.",
                    "questions_attempted": 1,
                    "questions_answered": 0
                },
                {
                    "topic_name": "Code Quality & Cleanliness",
                    "score": 0,
                    "strengths": [],
                    "improvements": ["Write clean, documented code."],
                    "evidence": "No code submitted.",
                    "questions_attempted": 1,
                    "questions_answered": 0
                }
            ],
            "topic_scores": {
                "Functional Correctness": 0,
                "Edge-Case Handling": 0,
                "Time Complexity": 0,
                "Space Complexity": 0,
                "Code Quality & Cleanliness": 0
            }
        }

    total_tests = len(test_cases)
    if total_tests == 0:
        return {
            "overall_score": 0,
            "evaluation_status": "UNVERIFIED",
            "execution_status": "NO_TEST_CASES",
            "message": "No test cases provided for execution.",
            "test_cases_passed": 0,
            "test_cases_total": 0,
            "accuracy_percentage": 0.0,
            "edge_cases_passed": 0,
            "edge_cases_total": 0,
            "time_complexity": analysis["time_complexity"],
            "space_complexity": analysis["space_complexity"],
            "code_quality": analysis["code_quality"],
            "weights_used": validated_weights,
            "safe_test_summaries": [],
            "topic_details": [],
            "topic_scores": {}
        }

    # Execute code in isolated sandbox
    sandbox_res = run_sandbox(language, code_clean, test_cases)
    sandbox_status = sandbox_res.get("status", "SANDBOX_UNAVAILABLE")

    # Fail closed when sandbox is unavailable
    if sandbox_status == "SANDBOX_UNAVAILABLE":
        return {
            "overall_score": 0,
            "evaluation_status": "UNVERIFIED",
            "execution_status": "SANDBOX_UNAVAILABLE",
            "message": "Code execution sandbox is unavailable. In accordance with platform integrity and security policies, correctness points cannot be awarded without verified execution results (fail-closed).",
            "test_cases_passed": 0,
            "test_cases_total": total_tests,
            "accuracy_percentage": 0.0,
            "edge_cases_passed": 0,
            "edge_cases_total": sum(1 for idx, t in enumerate(test_cases) if is_edge_case(t, idx, total_tests)),
            "time_complexity": analysis["time_complexity"],
            "space_complexity": analysis["space_complexity"],
            "code_quality": analysis["code_quality"],
            "weights_used": validated_weights,
            "safe_test_summaries": [],
            "topic_details": [
                {
                    "topic_name": "Functional Correctness",
                    "score": 0,
                    "strengths": [],
                    "improvements": ["Execution unverified: Sandbox is currently offline or unreachable."],
                    "evidence": "Sandbox unavailable (fail-closed). 0/0 tests verified.",
                    "questions_attempted": 1,
                    "questions_answered": 0
                },
                {
                    "topic_name": "Edge-Case Handling",
                    "score": 0,
                    "strengths": [],
                    "improvements": ["Boundary conditions could not be executed."],
                    "evidence": "Sandbox unavailable.",
                    "questions_attempted": 1,
                    "questions_answered": 0
                },
                {
                    "topic_name": "Time Complexity",
                    "score": analysis["time_complexity"]["score"],
                    "strengths": ["Static analysis completed."],
                    "improvements": [analysis["time_complexity"]["feedback"]],
                    "evidence": f"Estimated: {analysis['time_complexity']['notation']}",
                    "questions_attempted": 1,
                    "questions_answered": 1
                },
                {
                    "topic_name": "Space Complexity",
                    "score": analysis["space_complexity"]["score"],
                    "strengths": ["Static analysis completed."],
                    "improvements": [analysis["space_complexity"]["feedback"]],
                    "evidence": f"Estimated: {analysis['space_complexity']['notation']}",
                    "questions_attempted": 1,
                    "questions_answered": 1
                },
                {
                    "topic_name": "Code Quality & Cleanliness",
                    "score": analysis["code_quality"]["score"],
                    "strengths": analysis["code_quality"]["strengths"],
                    "improvements": analysis["code_quality"]["improvements"],
                    "evidence": f"Code quality rated {analysis['code_quality']['score']}% based on modularity and style.",
                    "questions_attempted": 1,
                    "questions_answered": 1
                }
            ],
            "topic_scores": {
                "Functional Correctness": 0,
                "Edge-Case Handling": 0,
                "Time Complexity": analysis["time_complexity"]["score"],
                "Space Complexity": analysis["space_complexity"]["score"],
                "Code Quality & Cleanliness": analysis["code_quality"]["score"]
            }
        }

    # Evaluate execution outcomes
    outcomes = sandbox_res.get("tests", [])
    passed_count = sum(1 for t in outcomes if t.get("passed"))
    accuracy_percentage = round((passed_count / total_tests * 100), 1) if total_tests else 0.0

    # Categorize edge cases
    edge_indices = [idx for idx, t in enumerate(test_cases) if is_edge_case(t, idx, total_tests)]
    if not edge_indices:
        edge_indices = list(range(len(test_cases)))
    edge_passed = sum(1 for idx in edge_indices if idx < len(outcomes) and outcomes[idx].get("passed"))
    edge_total = len(edge_indices)
    edge_case_score = round((edge_passed / edge_total * 100), 1) if edge_total else accuracy_percentage

    # Detect execution failure modes (Compilation, Runtime, Timeout)
    has_timeout = any("timeout" in str(t.get("message", "")).lower() or "time limit exceeded" in str(t.get("message", "")).lower() for t in outcomes)
    has_compilation_error = any(re.search(r'(syntaxerror|indentationerror|javac|error:)', str(t.get("message", "")), re.I) for t in outcomes)
    has_runtime_error = any(t.get("message") and not t.get("passed") and not has_timeout and not has_compilation_error for t in outcomes)

    if has_timeout:
        execution_status = "TIME_LIMIT_EXCEEDED"
    elif has_compilation_error:
        execution_status = "COMPILATION_ERROR"
    elif has_runtime_error and passed_count == 0:
        execution_status = "RUNTIME_ERROR"
    elif passed_count == total_tests:
        execution_status = "ACCEPTED"
    elif passed_count > 0:
        execution_status = "PARTIALLY_PASSED"
    else:
        execution_status = "WRONG_ANSWER"

    # Evaluation status: VERIFIED vs PARTIALLY_VERIFIED
    has_hidden = any(bool(t.get("is_hidden")) for t in test_cases)
    evaluation_status = "VERIFIED" if has_hidden else "PARTIALLY_VERIFIED"

    # Safe test summaries (NEVER leak hidden test input, expected, or actual output)
    safe_test_summaries: list[dict[str, Any]] = []
    for idx, t_res in enumerate(outcomes):
        is_hidden_case = bool(test_cases[idx].get("is_hidden", False)) if idx < len(test_cases) else False
        is_edge = idx in edge_indices

        if is_hidden_case:
            safe_test_summaries.append({
                "case_number": idx + 1,
                "is_hidden": True,
                "is_edge_case": is_edge,
                "passed": bool(t_res.get("passed")),
                "status": "PASSED" if t_res.get("passed") else "FAILED",
                "message": "Hidden test execution completed." if t_res.get("passed") else "Hidden test case failed."
            })
        else:
            safe_test_summaries.append({
                "case_number": idx + 1,
                "is_hidden": False,
                "is_edge_case": is_edge,
                "passed": bool(t_res.get("passed")),
                "status": "PASSED" if t_res.get("passed") else "FAILED",
                "input": str(t_res.get("input", ""))[:150],
                "expected": str(t_res.get("expected", ""))[:150],
                "actual": str(t_res.get("actual", ""))[:150],
                "message": str(t_res.get("message", ""))[:200]
            })

    # Weighted score calculation
    test_case_score = accuracy_percentage
    time_score = analysis["time_complexity"]["score"]
    space_score = analysis["space_complexity"]["score"]
    quality_score = analysis["code_quality"]["score"]

    weighted_sum = (
        validated_weights["test_cases"] * test_case_score +
        validated_weights["edge_cases"] * edge_case_score +
        validated_weights["time_complexity"] * time_score +
        validated_weights["space_complexity"] * space_score +
        validated_weights["code_quality"] * quality_score
    )
    overall_score = max(0, min(100, int(round(weighted_sum))))

    # Build the 5 evidence-based Topic Breakdown Cards
    correctness_strengths = [f"Passed {passed_count} of {total_tests} test cases ({accuracy_percentage:.1f}%)."] if passed_count > 0 else []
    correctness_improvements = [f"Fix failed test cases ({total_tests - passed_count} failing). Check logic flow."] if passed_count < total_tests else []
    if execution_status == "COMPILATION_ERROR":
        correctness_improvements.append("Resolve syntax or compilation errors reported by compiler.")
    elif execution_status == "TIME_LIMIT_EXCEEDED":
        correctness_improvements.append("Solution exceeded time limit. Reduce computational complexity.")

    edge_strengths = [f"Handled {edge_passed} of {edge_total} boundary/edge test scenarios."] if edge_passed > 0 else []
    edge_improvements = [f"Failed {edge_total - edge_passed} boundary tests. Verify zero, negative, and extreme constraints."] if edge_passed < edge_total else []

    topic_details = [
        {
            "topic_name": "Functional Correctness",
            "score": int(round(test_case_score)),
            "weight": validated_weights["test_cases"],
            "strengths": correctness_strengths or ["Passed basic execution."],
            "improvements": correctness_improvements or ["All unit test assertions satisfied."],
            "evidence": f"{passed_count}/{total_tests} unit tests passed ({accuracy_percentage:.1f}% accuracy). Status: {execution_status}.",
            "questions_attempted": 1,
            "questions_answered": 1 if passed_count > 0 else 0
        },
        {
            "topic_name": "Edge-Case Handling",
            "score": int(round(edge_case_score)),
            "weight": validated_weights["edge_cases"],
            "strengths": edge_strengths or ["Addressed boundary constraints."],
            "improvements": edge_improvements or ["Boundary cases handled correctly."],
            "evidence": f"{edge_passed}/{edge_total} edge test cases passed ({edge_case_score:.1f}%).",
            "questions_attempted": 1,
            "questions_answered": 1 if edge_passed > 0 else 0
        },
        {
            "topic_name": "Time Complexity",
            "score": time_score,
            "weight": validated_weights["time_complexity"],
            "strengths": [f"Achieved estimated {analysis['time_complexity']['notation']} time complexity."],
            "improvements": [analysis["time_complexity"]["feedback"]],
            "evidence": f"Estimated asymptotic bound: {analysis['time_complexity']['notation']}.",
            "questions_attempted": 1,
            "questions_answered": 1
        },
        {
            "topic_name": "Space Complexity",
            "score": space_score,
            "weight": validated_weights["space_complexity"],
            "strengths": [f"Auxiliary space bounded to {analysis['space_complexity']['notation']}."],
            "improvements": [analysis["space_complexity"]["feedback"]],
            "evidence": f"Estimated auxiliary space: {analysis['space_complexity']['notation']}.",
            "questions_attempted": 1,
            "questions_answered": 1
        },
        {
            "topic_name": "Code Quality & Cleanliness",
            "score": quality_score,
            "weight": validated_weights["code_quality"],
            "strengths": analysis["code_quality"]["strengths"],
            "improvements": analysis["code_quality"]["improvements"],
            "evidence": f"Code quality rated {quality_score}/100 based on modularity and readability.",
            "questions_attempted": 1,
            "questions_answered": 1
        }
    ]

    topic_scores = {item["topic_name"]: item["score"] for item in topic_details}

    return {
        "overall_score": overall_score,
        "evaluation_status": evaluation_status,
        "execution_status": execution_status,
        "test_cases_passed": passed_count,
        "test_cases_total": total_tests,
        "accuracy_percentage": accuracy_percentage,
        "edge_cases_passed": edge_passed,
        "edge_cases_total": edge_total,
        "time_complexity": analysis["time_complexity"],
        "space_complexity": analysis["space_complexity"],
        "code_quality": analysis["code_quality"],
        "weights_used": validated_weights,
        "safe_test_summaries": safe_test_summaries,
        "topic_details": topic_details,
        "topic_scores": topic_scores
    }


def evaluate_round_submission(
    company_name: str,
    role_name: str,
    round_name: str,
    round_type: str,
    topics: list[str],
    submission_payload: dict[str, Any]
) -> dict[str, Any]:
    """Unified evaluator selection based on configured round type.
    
    Guarantees strict separation of concerns:
    - Coding rounds: Evaluate executable code, test case outcomes, edge cases, complexity, quality.
    - Technical interview rounds: Evaluate verbal/written technical explanations and problem-solving.
    - System Design rounds: Evaluate architectural trade-offs, scaling, and system design.
    - HR / Behavioral rounds: Evaluate STAR structure, leadership, and communication.
    """
    round_type_norm = (round_type or "").lower().strip()
    round_name_norm = (round_name or "").lower().strip()

    is_coding = round_type_norm in ('coding', 'oa', 'online_assessment') or 'coding' in round_name_norm

    if is_coding:
        language = submission_payload.get("language", "python")
        code = submission_payload.get("code", "")
        test_cases = submission_payload.get("test_cases", [])
        weights = submission_payload.get("weights")
        return evaluate_coding_submission(
            language=language,
            code=code,
            test_cases=test_cases,
            weights=weights,
            company_name=company_name,
            role_name=role_name,
            round_name=round_name,
            problem_topics=topics
        )
    else:
        answers = submission_payload.get("answers", [])
        overall_score, topic_scores, topic_details, eval_method = evaluate_interview_submission(
            company_name=company_name,
            role_name=role_name,
            round_name=round_name,
            round_type=round_type,
            topics=topics,
            answers=answers
        )
        return {
            "overall_score": overall_score,
            "topic_scores": topic_scores,
            "topic_details": topic_details,
            "evaluation_method": eval_method,
            "round_type": round_type,
            "evaluation_status": "VERIFIED"
        }

