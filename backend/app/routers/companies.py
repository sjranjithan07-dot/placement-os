from fastapi import APIRouter, HTTPException
from ..services.company_intelligence import all_companies, company, confidence
from ..services.retrieval import relevant_reports

router = APIRouter(prefix='/api/companies', tags=['company intelligence'])
@router.get('')
def list_companies(): return {'data':all_companies(),'status':200}
@router.get('/{company_id}/blueprint')
def blueprint(company_id: str):
    result=company(company_id)
    if not result: raise HTTPException(404,'Company not found')
    return {'data':result,'status':200}
@router.get('/{company_id}/{role_id}/historical-reports')
def reports(company_id: str, role_id: str, round_name: str = ''):
    result = company(company_id)
    if not result or not any(role['id'] == role_id for role in result['roles']): raise HTTPException(404,'Company role not found')
    return {'data': relevant_reports(company_id, role_id, round_name), 'status': 200}
@router.get('/evidence/confidence')
def evidence_confidence(evidence_count:int, source_type:str, year:int, role_relevance:float=1): return {'data':confidence(evidence_count,source_type,year,role_relevance),'status':200}
