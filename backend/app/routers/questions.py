from fastapi import APIRouter, Depends, HTTPException

from ..schemas import QuestionGradeIn, QuestionSetIn
from ..services.question_allocator import allocate_questions, grade_questions
from .deps import current_user

router = APIRouter(prefix='/api/questions', tags=['unique assessment questions'])

@router.post('/allocate', status_code=201)
def allocate(payload: QuestionSetIn, user: dict = Depends(current_user)):
    try:
        return {'data': allocate_questions(user['id'], payload.model_dump()), 'status': 201}
    except ValueError as error:
        raise HTTPException(422, str(error))
    except PermissionError as error:
        raise HTTPException(409, str(error))

@router.post('/grade')
def grade(payload: QuestionGradeIn, user: dict = Depends(current_user)):
    try:
        return {'data': grade_questions(user['id'], payload.model_dump()), 'status': 200}
    except ValueError as error:
        raise HTTPException(422, str(error))
    except PermissionError as error:
        raise HTTPException(409, str(error))
