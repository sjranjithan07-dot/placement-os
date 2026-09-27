import re
from fastapi import APIRouter, Depends, HTTPException
from ..database import connection, load
from ..schemas import CodingSubmitIn, InterviewAnswerIn
from ..services.coding_sandbox import run
from ..services.journey import submit
from .deps import current_user

router=APIRouter(prefix='/api/practice',tags=['practice engines'])
@router.post('/coding/submit',status_code=202)
def coding_submit(payload:CodingSubmitIn,user:dict=Depends(current_user)):
    with connection() as db:
        row = db.execute('SELECT question_payload FROM question_exposures WHERE user_id=? AND company_id=? AND role_id=? AND round_id=? AND question_key=?', (user['id'], payload.company_id, payload.role_id, payload.round_id, payload.problem_id)).fetchone()
    if not row: raise HTTPException(404, 'Coding problem was not allocated to this candidate.')
    problem = load(row['question_payload']); tests = problem.get('_runner_tests')
    if not tests: raise HTTPException(422, 'This coding problem has no executable test specification. Start a new coding round.')
    outcome = run(payload.language, payload.code, tests)
    if outcome['status'] != 'COMPLETED': raise HTTPException(503, outcome['message'])
    passed = sum(1 for test in outcome['tests'] if test['passed']); score = round(passed * 100 / len(tests))
    result = submit(user['id'], {**payload.model_dump(), 'score': score, 'topic_scores': {problem['topic']: score}, 'time_seconds': 0})
    return {'data': {'problem_id': payload.problem_id, 'score': score, 'passed_tests': passed, 'total_tests': len(tests), 'tests': outcome['tests'], **result}, 'status': 200}
@router.post('/interview/evaluate')
def evaluate_interview(payload:InterviewAnswerIn,user:dict=Depends(current_user)):
    words=payload.answer_text.split(); fillers=len(re.findall(r'\b(um|uh|like|basically)\b',payload.answer_text,re.I)); star=bool(re.search(r'\b(situation|task|action|result)\b',payload.answer_text,re.I)); quantified=bool(re.search(r'\d+%?|\d+\s*(ms|users|hours)',payload.answer_text,re.I))
    clarity=min(90,55+len(words)//2); structure=85 if star else 58; relevance=80 if len(words)>30 else 60; score=round((clarity+structure+relevance)/3)
    return {'data':{'overallScore':score,'communication':{'level':'Good' if clarity>=75 else 'Developing','speaking_pace':'Not available in text mode','filler_word_count':fillers,'answer_length_words':len(words)},'evidence':[{'label':'Answer structure','status':'good' if star else 'needs_improvement','note':'STAR markers detected' if star else 'Add Situation, Task, Action, and Result.'},{'label':'Specific impact','status':'good' if quantified else 'moderate','note':'Quantified outcome found' if quantified else 'Add a measured result or scope.'}], 'next_question':'What was your individual contribution and why did you choose that technical approach?'},'status':200}
