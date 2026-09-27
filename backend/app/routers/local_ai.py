from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .deps import current_user
from ..services.ai_quota import reserve_ai_request
from ..services.ollama import chat as groq_chat


router = APIRouter(prefix='/api/local-ai', tags=['cloud ai'])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)


@router.post('/chat')
def chat(payload: ChatRequest, user: dict = Depends(current_user)):
    """Use Groq for an authenticated PlacementOS AI request."""
    reserve_ai_request(user['id'])
    message = groq_chat([{'role': 'user', 'content': payload.message.strip()}])
    return {'data': {'message': message, 'provider': 'groq'}, 'status': 200}
