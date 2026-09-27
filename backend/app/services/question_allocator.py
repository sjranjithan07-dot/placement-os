"""Original, deterministic question allocation with durable no-repeat tracking."""
from datetime import UTC, datetime
from uuid import uuid4

from ..database import connection, dump, load
from .company_intelligence import company
from .journey import current_journey, submit


def _aptitude_question(topic: str, variant: int) -> dict:
    if topic.lower().startswith('quant'):
        rate, minutes, extra = 8 + variant % 9, 12 + variant % 13, 40 + variant % 17
        answer = rate * minutes + extra
        return {'kind': 'aptitude', 'topic': topic, 'difficulty': 'medium', 'prompt': f'A placement practice lab processes {rate} records per minute for {minutes} minutes, then processes {extra} more records. How many records are processed in total?', 'options': [str(answer - 12), str(answer), str(answer + 8), str(answer + 20)], '_answer_index': 1}
    if topic.lower().startswith('verbal'):
        words = [('concise', 'brief and clear'), ('reliable', 'consistently dependable'), ('adapt', 'adjust to a new condition'), ('collaborate', 'work effectively with others')]
        word, meaning = words[variant % len(words)]
        return {'kind': 'aptitude', 'topic': topic, 'difficulty': 'easy', 'prompt': f'Choose the closest meaning of "{word}" in a professional interview response.', 'options': [meaning, 'avoid responsibility', 'speak without evidence', 'repeat unrelated details'], '_answer_index': 0}
    start, step = 2 + variant % 7, 3 + variant % 6
    sequence = [start + step * item for item in range(4)]
    answer = start + step * 4
    return {'kind': 'aptitude', 'topic': topic, 'difficulty': 'medium', 'prompt': f'What is the next number in this sequence? {", ".join(map(str, sequence))}, ?', 'options': [str(answer - step), str(answer), str(answer + step), str(answer + step * 2)], '_answer_index': 1}


def _coding_question(topic: str, variant: int) -> dict:
    names = {'arrays': 'Stable Window Score', 'hashing': 'Unique Event Counter', 'strings': 'Segment Signature', 'trees': 'Layer Signal', 'graphs': 'Route Coverage', 'sql': 'Candidate Activity Summary'}
    normalized = topic.lower().replace(' ', '')
    title = names.get(normalized, f'{topic} Practice Challenge')
    limit = 10 + variant % 16
    divisor = 2 + variant % 5
    tests = [
        {'input': '1 2 3 4 5', 'expected': str(sum(value for value in [1, 2, 3, 4, 5] if value % divisor == 0))},
        {'input': '6 7 8 9 10 11 12', 'expected': str(sum(value for value in [6, 7, 8, 9, 10, 11, 12] if value % divisor == 0))},
        {'input': '-6 -3 0 3 6 8', 'expected': str(sum(value for value in [-6, -3, 0, 3, 6, 8] if value % divisor == 0))},
    ]
    return {
        'kind': 'coding', 'topic': topic, 'difficulty': 'medium' if variant % 3 else 'hard',
        'title': f'{title} #{variant}',
        'prompt': f'Write an original {topic} solution. Read whitespace-separated integers from standard input and print the sum of values divisible by {divisor}. Aim for O(n) time and O(1) extra space.',
        'examples': [{'input': tests[0]['input'], 'output': tests[0]['expected']}],
        'constraints': [f'1 <= n <= {limit * 1000}', 'Prefer an O(n) or O(n log n) approach.'],
        '_runner_tests': tests,
    }


def allocate_questions(user_id: str, payload: dict) -> dict:
    blueprint = company(payload['company_id'])
    if not blueprint:
        raise ValueError('Unknown company')
    round_ = next((item for item in blueprint['rounds'] if item['id'] == payload['round_id']), None)
    if not round_:
        raise ValueError('Unknown round')
    journey = current_journey(user_id, payload['company_id'], payload['role_id'])
    active_round = next(item for item in journey['rounds'] if item['id'] == round_['id'])
    if active_round['status'] == 'LOCKED':
        raise PermissionError('This round is locked until the previous required round is passed.')
    with connection() as db:
        seen = {row['question_key'] for row in db.execute('SELECT question_key FROM question_exposures WHERE user_id=?', (user_id,)).fetchall()}
    questions = []
    kind = 'coding' if round_['type'] == 'coding' else 'aptitude'
    with connection() as db:
        reviewed = db.execute(
            'SELECT id, topic, difficulty, payload FROM admin_questions WHERE company_id=? AND role_id=? AND round_id=? AND kind=? AND active=1 ORDER BY created_at DESC',
            (payload['company_id'], payload['role_id'], payload['round_id'], kind),
        ).fetchall()
    for row in reviewed:
        key = f'admin:{row["id"]}'
        if key in seen:
            continue
        question = load(row['payload'])
        question.update({'id': key, 'kind': kind, 'topic': row['topic'], 'difficulty': row['difficulty'], 'source': 'admin_reviewed'})
        questions.append(question)
        seen.add(key)
        if len(questions) == payload['count']:
            break
    for variant in range(1, 1001):
        if len(questions) == payload['count']:
            break
        topic = round_['topics'][(variant - 1) % len(round_['topics'])]
        key = f'{kind}:{topic.lower()}:{variant}'
        if key in seen:
            continue
        question = _coding_question(topic, variant) if kind == 'coding' else _aptitude_question(topic, variant)
        question['id'] = key
        question['source'] = 'original_generated'
        questions.append(question)
        seen.add(key)
        if len(questions) == payload['count']:
            break
    if len(questions) < payload['count']:
        raise ValueError('The unique question bank is exhausted for this student. Add more vetted question templates before another retake.')
    now = datetime.now(UTC).isoformat()
    with connection() as db:
        for question in questions:
            db.execute('INSERT INTO question_exposures VALUES (?,?,?,?,?,?,?,?)', (str(uuid4()), user_id, payload['company_id'], payload['role_id'], payload['round_id'], question['id'], dump(question), now))
    public_questions = [{key: value for key, value in question.items() if not key.startswith('_')} for question in questions]
    return {'company_id': payload['company_id'], 'role_id': payload['role_id'], 'round_id': payload['round_id'], 'questions': public_questions, 'no_repeat_scope': 'This student will not receive these question IDs again in any company journey.'}


def grade_questions(user_id: str, payload: dict) -> dict:
    """Grade server-side using private answer keys stored with question exposures."""
    blueprint = company(payload['company_id'])
    round_ = next((item for item in (blueprint or {}).get('rounds', []) if item['id'] == payload['round_id']), None)
    if not round_ or round_['type'] != 'aptitude':
        raise ValueError('Only aptitude rounds can be automatically graded.')
    answer_map = {item['question_id']: item['selected_index'] for item in payload['answers']}
    if not answer_map: raise ValueError('Answer at least one question before submitting.')
    placeholders = ','.join('?' for _ in answer_map)
    with connection() as db:
        rows = db.execute(f'SELECT question_key, question_payload FROM question_exposures WHERE user_id=? AND company_id=? AND role_id=? AND round_id=? AND question_key IN ({placeholders})', (user_id, payload['company_id'], payload['role_id'], payload['round_id'], *answer_map)).fetchall()
    if len(rows) != len(answer_map): raise PermissionError('One or more questions do not belong to this assessment.')
    topics: dict[str, list[int]] = {}
    correct = 0
    for row in rows:
        question = load(row['question_payload'])
        expected = question.get('_answer_index')
        if expected is None: raise ValueError('This question set cannot be graded. Start a new assessment.')
        is_correct = int(answer_map[row['question_key']] == expected)
        correct += is_correct
        topics.setdefault(question['topic'], []).append(is_correct)
    total = len(rows); score = round(correct * 100 / total)
    topic_scores = {topic: round(sum(values) * 100 / len(values)) for topic, values in topics.items()}
    evaluation = submit(user_id, {**payload, 'score': score, 'topic_scores': topic_scores})
    return {'score': score, 'correct_answers': correct, 'incorrect_answers': total - correct, 'total_questions': total, 'topic_scores': topic_scores, **evaluation}
