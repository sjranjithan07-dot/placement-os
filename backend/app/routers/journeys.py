from fastapi import APIRouter, Depends, HTTPException
from ..schemas import AssessmentSubmitIn, StartJourneyIn
from ..services import journey
from .deps import current_user

router=APIRouter(prefix='/api/journeys',tags=['adaptive journeys'])
@router.post('/start')
def start(payload:StartJourneyIn,user:dict=Depends(current_user)):
    try:return {'data':journey.current_journey(user['id'],payload.company_id,payload.role_id),'status':200}
    except ValueError as error:raise HTTPException(404,str(error))
@router.get('/{company_id}/{role_id}')
def get_journey(company_id:str,role_id:str,user:dict=Depends(current_user)):
    try:return {'data':journey.current_journey(user['id'],company_id,role_id),'status':200}
    except ValueError as error:raise HTTPException(404,str(error))
@router.post('/assessments/submit',status_code=201)
@router.post('/submit',status_code=201)
def submit_assessment(payload:AssessmentSubmitIn,user:dict=Depends(current_user)):
    try:return {'data':journey.submit(user['id'],payload.model_dump()),'status':201}
    except ValueError as error:raise HTTPException(422,str(error))
    except PermissionError as error:raise HTTPException(409,str(error))
@router.get('/{company_id}/{role_id}/readiness')
def company_readiness(company_id:str,role_id:str,user:dict=Depends(current_user)):
    try:return {'data':journey.readiness(user['id'],company_id,role_id),'status':200}
    except AttributeError:raise HTTPException(404,'Company not found')
@router.get('/{company_id}/{role_id}/history')
def get_history(company_id:str,role_id:str,user:dict=Depends(current_user)):
    return {'data':journey.history(user['id'], company_id, role_id),'status':200}
@router.post('/recovery-plans/{plan_id}/days/{day_number}/complete')
def complete_recovery_day(plan_id:str,day_number:int,user:dict=Depends(current_user)):
    try:return {'data':journey.complete_plan_day(user['id'],plan_id,day_number),'status':200}
    except ValueError as error:raise HTTPException(404,str(error))

@router.post('/recovery-plans/{plan_id}/request-early-retake')
def request_early_retake(plan_id:str,user:dict=Depends(current_user)):
    try:return {'data':journey.request_early_retake(user['id'],plan_id),'status':200,'message':'Fast-track retake authorized. You can re-attempt the assessment now.'}
    except ValueError as error:raise HTTPException(404,str(error))

