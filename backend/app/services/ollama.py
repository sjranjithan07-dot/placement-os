"""Cloud AI client backed exclusively by Groq.

The historical module name is retained to avoid breaking existing imports while
the application migrates away from local Ollama.
"""
import json
import logging
from uuid import uuid4
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import HTTPException, status

from ..core.config import settings

log = logging.getLogger(__name__)
GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
GROQ_TRANSCRIPTION_URL = 'https://api.groq.com/openai/v1/audio/transcriptions'
SYSTEM_PROMPT = (
    'You are PlacementOS Core, an expert placement-preparation coach. '
    'Give precise, constructive answers. Never present generated practice content as an official company interview question.'
)


def chat(messages: list[dict[str, str]], timeout: int = 20) -> str:
    """Send an authenticated request to Groq; never fall back to a local model."""
    if not settings.groq_api_key:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            'Cloud AI is not configured. Add GROQ_API_KEY to the backend environment.',
        )

    body = {
        'model': settings.groq_model,
        'messages': [{'role': 'system', 'content': SYSTEM_PROMPT}, *messages],
        'temperature': 0.3,
        'max_tokens': 512,
    }
    request = Request(
        GROQ_URL,
        data=json.dumps(body).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'Authorization': f'Bearer {settings.groq_api_key}'},
        method='POST',
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            payload = json.loads(response.read().decode('utf-8'))
        content = payload['choices'][0]['message']['content'].strip()
        if not content:
            raise ValueError('Empty Groq response')
        return content
    except HTTPError as error:
        log.warning('Groq request failed with HTTP %s', error.code)
        if error.code in (401, 403):
            raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Cloud AI credentials are invalid or unavailable.') from error
        if error.code == 429:
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, 'Cloud AI is busy or its provider quota is exhausted. Please try again later.') from error
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, 'Cloud AI could not complete the request. Please try again.') from error
    except (URLError, KeyError, TypeError, ValueError, json.JSONDecodeError) as error:
        log.warning('Groq request failed: %s', error)
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, 'Cloud AI could not complete the request. Please try again.') from error


def transcribe(audio: bytes, filename: str, content_type: str, language: str | None = None, timeout: int = 45) -> str:
    """Transcribe one in-memory audio recording with Groq Whisper.

    The caller owns the bytes and must not persist them. This function uses the
    provider's OpenAI-compatible multipart endpoint without writing temp files.
    """
    if not settings.groq_api_key:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Cloud AI is not configured. Add GROQ_API_KEY to the backend environment.')
    boundary = f'----PlacementOS{uuid4().hex}'
    fields = [('model', 'whisper-large-v3-turbo'), ('response_format', 'json'), ('temperature', '0')]
    if language:
        fields.append(('language', language))
    chunks: list[bytes] = []
    for name, value in fields:
        chunks.extend((f'--{boundary}\r\n'.encode(), f'Content-Disposition: form-data; name="{name}"\r\n\r\n'.encode(), value.encode(), b'\r\n'))
    safe_filename = filename.replace('"', '') or 'interview-answer.webm'
    chunks.extend((
        f'--{boundary}\r\n'.encode(),
        f'Content-Disposition: form-data; name="file"; filename="{safe_filename}"\r\n'.encode(),
        f'Content-Type: {content_type}\r\n\r\n'.encode(),
        audio,
        b'\r\n',
        f'--{boundary}--\r\n'.encode(),
    ))
    request = Request(GROQ_TRANSCRIPTION_URL, data=b''.join(chunks), headers={
        'Content-Type': f'multipart/form-data; boundary={boundary}',
        'Authorization': f'Bearer {settings.groq_api_key}',
    }, method='POST')
    try:
        with urlopen(request, timeout=timeout) as response:
            payload = json.loads(response.read().decode('utf-8'))
        text = str(payload.get('text', '')).strip()
        if not text:
            raise ValueError('Empty Groq transcription')
        return text
    except HTTPError as error:
        log.warning('Groq transcription failed with HTTP %s', error.code)
        if error.code in (401, 403):
            raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Cloud AI credentials are invalid or unavailable.') from error
        if error.code == 429:
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, 'Cloud transcription is busy or its provider quota is exhausted. Please try again later.') from error
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, 'Cloud transcription could not complete. Please try again.') from error
    except (URLError, TypeError, ValueError, json.JSONDecodeError) as error:
        log.warning('Groq transcription failed: %s', error)
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, 'Cloud transcription could not complete. Please try again.') from error
