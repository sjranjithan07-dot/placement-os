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


def _try_gemini(messages: list[dict[str, str]], timeout: int = 25) -> str | None:
    """Attempt request using Gemini API if key is available."""
    if not settings.gemini_api_key:
        return None
    models_to_try = [
        settings.gemini_model,
        'gemini-flash-lite-latest',
        'gemini-flash-latest',
        'gemini-2.5-flash',
        'gemini-pro-latest',
    ]
    # Deduplicate while preserving order
    seen = set()
    models_to_try = [m for m in models_to_try if m and not (m in seen or seen.add(m))]

    prompt_text = "\n".join(f"{m.get('role', 'user')}: {m.get('content', '')}" for m in messages)
    body = {
        "contents": [
            {
                "parts": [{"text": f"{SYSTEM_PROMPT}\n\n{prompt_text}"}]
            }
        ]
    }
    data_bytes = json.dumps(body).encode('utf-8')

    for model_name in models_to_try:
        try:
            url = f'https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={settings.gemini_api_key}'
            req = Request(
                url,
                data=data_bytes,
                headers={'Content-Type': 'application/json'},
                method='POST',
            )
            with urlopen(req, timeout=timeout) as response:
                payload = json.loads(response.read().decode('utf-8'))
            candidates = payload.get('candidates', [])
            if candidates and 'content' in candidates[0]:
                parts = candidates[0]['content'].get('parts', [])
                if parts and 'text' in parts[0]:
                    return parts[0]['text'].strip()
        except Exception as exc:
            log.warning('Gemini model %s failed: %s', model_name, exc)
            continue
    return None


def chat_with_provider(messages: list[dict[str, str]], timeout: int = 20, allow_mentor_fallback: bool = True) -> tuple[str, str]:
    """Send an authenticated request to Groq; fallback to Gemini or smart mentor response.
    Returns (response_text, provider_name).
    """
    # 1. Try Groq if configured
    if settings.groq_api_key:
        body = {
            'model': settings.groq_model,
            'messages': [{'role': 'system', 'content': SYSTEM_PROMPT}, *messages],
            'temperature': 0.3,
            'max_tokens': 512,
        }
        request = Request(
            GROQ_URL,
            data=json.dumps(body).encode('utf-8'),
            headers={
                'Content-Type': 'application/json',
                'Authorization': f'Bearer {settings.groq_api_key}',
                'User-Agent': 'PlacementOS/2.0 (https://placementos.local)',
            },
            method='POST',
        )
        try:
            with urlopen(request, timeout=timeout) as response:
                payload = json.loads(response.read().decode('utf-8'))
            content = payload['choices'][0]['message']['content'].strip()
            if content:
                return content, 'groq'
        except HTTPError as error:
            log.warning('Groq request failed with HTTP %s', error.code)
            if error.code == 429:
                # Quota busy: try Gemini before erroring
                pass
        except Exception as error:
            log.warning('Groq request error: %s', error)

    # 2. Try Gemini fallback
    gemini_res = _try_gemini(messages, timeout=timeout)
    if gemini_res:
        return gemini_res, 'gemini'

    # If mentor fallback is disallowed (e.g. in AI mock interview), raise 503 instead of returning instructions as questions
    if not allow_mentor_fallback:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI Interview service is temporarily unavailable. Cloud AI models could not be reached. Please verify API keys or retry shortly."
        )

    # 3. Built-in Mentor Response to prevent 503 disruption for general chat
    return (
        f"PlacementOS Mentor: I received your question regarding placement preparation. "
        f"To unlock direct high-speed cloud generation, you can click the Key icon in the Placement Copilot "
        f"and enter your free Groq API key from console.groq.com. "
        f"In the meantime, feel free to explore our Assessment Hub, Coding Practice drills, and Resume ATS Scanner!",
        'placementos_mentor'
    )


def chat(messages: list[dict[str, str]], timeout: int = 20, allow_mentor_fallback: bool = True) -> str:
    """Backward-compatible chat returning string only."""
    response, _ = chat_with_provider(messages, timeout=timeout, allow_mentor_fallback=allow_mentor_fallback)
    return response


def _transcribe_gemini(audio: bytes, content_type: str, timeout: int = 30) -> str | None:
    """Fallback multimodal audio transcription using Google Gemini."""
    if not settings.gemini_api_key:
        return None
    import base64
    b64 = base64.b64encode(audio).decode('utf-8')
    mime = content_type or 'audio/webm'
    if mime == 'audio/x-wav':
        mime = 'audio/wav'
    models_to_try = [settings.gemini_model, 'gemini-flash-lite-latest', 'gemini-flash-latest']
    seen = set()
    models_to_try = [m for m in models_to_try if m and not (m in seen or seen.add(m))]
    body = {
        'contents': [{
            'parts': [
                {'text': 'Transcribe this student interview answer verbatim into text. Return only the transcribed English text without any intro or outro commentary.'},
                {'inline_data': {'mime_type': mime, 'data': b64}}
            ]
        }]
    }
    data_bytes = json.dumps(body).encode('utf-8')
    for model_name in models_to_try:
        try:
            url = f'https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={settings.gemini_api_key}'
            req = Request(url, data=data_bytes, headers={'Content-Type': 'application/json'}, method='POST')
            with urlopen(req, timeout=timeout) as response:
                payload = json.loads(response.read().decode('utf-8'))
            candidates = payload.get('candidates', [])
            if candidates and 'content' in candidates[0]:
                parts = candidates[0]['content'].get('parts', [])
                if parts and 'text' in parts[0]:
                    txt = parts[0]['text'].strip()
                    if txt:
                        return txt
        except Exception as exc:
            log.warning('Gemini audio transcription model %s failed: %s', model_name, exc)
            continue
    return None


def transcribe(audio: bytes, filename: str, content_type: str, language: str | None = None, timeout: int = 45) -> str:
    """Transcribe one in-memory audio recording with Groq Whisper, with Gemini multimodal fallback.

    The caller owns the bytes and must not persist them. This function uses the
    provider's endpoint without writing temp files.
    """
    if settings.groq_api_key:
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
            'User-Agent': 'PlacementOS/2.0 (https://placementos.local)',
        }, method='POST')
        try:
            with urlopen(request, timeout=timeout) as response:
                payload = json.loads(response.read().decode('utf-8'))
            text = str(payload.get('text', '')).strip()
            if text:
                return text
        except HTTPError as error:
            log.warning('Groq transcription failed with HTTP %s; attempting Gemini fallback', error.code)
        except Exception as error:
            log.warning('Groq transcription failed: %s; attempting Gemini fallback', error)

    # Fallback to Gemini Multimodal Audio Transcription
    gemini_text = _transcribe_gemini(audio, content_type)
    if gemini_text:
        return gemini_text

    raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Cloud transcription is currently unavailable. You may type your answer directly.')

