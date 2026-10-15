import asyncio
from datetime import UTC, datetime
from uuid import uuid4
from io import BytesIO
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from ..core.config import settings
from ..database import connection, dump
from ..services.resume import extract_profile
from ..services.ollama import chat
from ..services.ai_quota import reserve_ai_request
from .deps import current_user

router=APIRouter(prefix='/api/resumes',tags=['resume intelligence'])


def _extract_pdf_text(content: bytes) -> str:
    from pypdf import PdfReader
    return '\n'.join(page.extract_text() or '' for page in PdfReader(BytesIO(content)).pages)


@router.post('/upload',status_code=201)
async def upload_resume(file:UploadFile=File(...),user:dict=Depends(current_user)):
    if file.content_type not in {'application/pdf','text/plain'}: raise HTTPException(415,'Only PDF or plain text resumes are accepted')
    content=await file.read()
    if not content or len(content)>settings.max_resume_bytes: raise HTTPException(413,f'Resume must be between 1 byte and {settings.max_resume_bytes} bytes')
    if file.content_type == 'text/plain': text=content.decode('utf-8',errors='ignore')
    else:
        try:
            text = await asyncio.to_thread(_extract_pdf_text, content)
        except ImportError: raise HTTPException(503,'PDF extraction dependency is unavailable. Install backend requirements.')
        except Exception: raise HTTPException(422,'The uploaded PDF could not be read. Upload a non-encrypted PDF.')
    patch=extract_profile(text)
    record={'id':str(uuid4()),'user_id':user['id'],'filename':file.filename or 'resume.pdf','extracted_text':text,'profile_patch':dump(patch),'created_at':datetime.now(UTC).isoformat()}
    with connection() as db: db.execute('INSERT INTO resumes VALUES (:id,:user_id,:filename,:extracted_text,:profile_patch,:created_at)',record)
    return {'data':{'resume_id':record['id'],'filename':record['filename'],'extracted_profile':patch,'message':'Review extracted fields before saving them to your candidate profile.'},'status':201}

@router.post('/ai-analysis')
def ai_analysis(user:dict=Depends(current_user)):
    """Generate resume coaching with Groq after an upload."""
    with connection() as db:
        row=db.execute('SELECT filename, extracted_text, profile_patch FROM resumes WHERE user_id=? ORDER BY created_at DESC LIMIT 1',(user['id'],)).fetchone()
    if not row: raise HTTPException(404,'Upload a resume before requesting analysis.')
    prompt=f'''Review this fresher resume for placement preparation. Give concise sections: STRENGTHS, GAPS, PROJECT_QUESTIONS, INTERNSHIP_QUESTIONS, NEXT_ACTIONS. Do not invent experience. Mention uncertainty when extraction is unclear. Resume: {row['extracted_text'][:12000]}'''
    reserve_ai_request(user['id'])
    return {'data':{'filename':row['filename'],'analysis':chat([{'role':'user','content':prompt}]),'provider':'groq','notice':'This is cloud AI coaching, not a hiring decision.'},'status':200}
