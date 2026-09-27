"""Redis-backed API request limiter with a development-only local fallback."""
from collections import defaultdict
from time import time

from fastapi import HTTPException, status

from ..core.config import settings

_local_windows: dict[str, tuple[int, int]] = defaultdict(lambda: (0, 0))
_redis_client = None


def _redis():
    global _redis_client
    if not settings.redis_url:
        return None
    if _redis_client is None:
        try:
            from redis import Redis
            _redis_client = Redis.from_url(settings.redis_url, decode_responses=True, socket_connect_timeout=1, socket_timeout=1)
            _redis_client.ping()
        except Exception:
            _redis_client = False
    return _redis_client if _redis_client is not False else None


def enforce_request_limit(client_key: str) -> None:
    """Allow up to the configured number of API requests per minute per client."""
    limit = settings.api_rate_limit_per_minute
    if limit < 1:
        return
    minute = int(time() // 60)
    key = f'placementos:rate:{minute}:{client_key}'
    redis = _redis()
    if redis:
        try:
            count = int(redis.incr(key))
            if count == 1:
                redis.expire(key, 70)
            if count <= limit:
                return
        except Exception:
            if settings.require_redis_rate_limit:
                raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Request protection is temporarily unavailable.')
    elif settings.require_redis_rate_limit:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Request protection is temporarily unavailable.')

    local_key = f'{minute}:{client_key}'
    old_minute, count = _local_windows[local_key]
    count = count + 1 if old_minute == minute else 1
    _local_windows[local_key] = (minute, count)
    if count <= limit:
        return
    raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, 'Too many requests. Please wait a minute and try again.')
