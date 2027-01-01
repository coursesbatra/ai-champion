import time
from collections import defaultdict, deque

from fastapi import HTTPException, status

from app.core.auth import CurrentUser
from app.core.config import settings

_calls: dict[int, deque[float]] = defaultdict(deque)


def limit_llm_calls(user: CurrentUser) -> None:
    """At most N LLM requests per user per minute. In memory: with several servers, use Redis."""
    now = time.monotonic()
    calls = _calls[user.id]
    while calls and now - calls[0] > 60:
        calls.popleft()
    if len(calls) >= settings.requests_per_minute:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many questions. Please wait a minute.")
    calls.append(now)
