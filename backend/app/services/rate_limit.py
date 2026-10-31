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


def extract_client_ip(request) -> str:
    """Extract real client IP, respecting trusted reverse proxies (e.g., Nginx)."""
    raw_client = request.client.host if request.client else 'unknown'

    # Check if proxy is trusted:
    # 1. explicit trust_all_proxies
    # 2. client matches trusted_proxies list
    # 3. internal/loopback/docker network addresses (127.*, 10.*, 172.16-31.*, 192.168.*, ::1)
    is_trusted = settings.trust_all_proxies or (raw_client in settings.trusted_proxies)
    if not is_trusted and raw_client:
        if raw_client.startswith(('127.', '10.', '192.168.', '::1')) or raw_client == 'localhost':
            is_trusted = True
        elif raw_client.startswith('172.'):
            parts = raw_client.split('.')
            if len(parts) >= 2 and parts[1].isdigit() and 16 <= int(parts[1]) <= 31:
                is_trusted = True

    if is_trusted:
        real_ip = request.headers.get('x-real-ip')
        if real_ip and real_ip.strip():
            return real_ip.strip()
        forwarded = request.headers.get('x-forwarded-for')
        if forwarded:
            ips = [ip.strip() for ip in forwarded.split(',') if ip.strip()]
            if ips:
                return ips[0]

    return raw_client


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