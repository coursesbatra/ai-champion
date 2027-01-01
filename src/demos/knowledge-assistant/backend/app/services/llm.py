import time
from collections.abc import Iterator
from functools import lru_cache

import anthropic

from app.core.config import settings
from app.core.usage import record_usage


class LLMError(Exception):
    """Has a message that is safe to show to the user."""


@lru_cache(maxsize=1)
def get_client() -> anthropic.Anthropic:
    return anthropic.Anthropic()


def friendly_error(error: anthropic.APIError) -> LLMError:
    if isinstance(error, anthropic.RateLimitError):
        return LLMError("The assistant is busy. Please try again in a minute.")
    return LLMError("The assistant is not available right now.")


def stream_text(system: str, messages: list[dict], user_id: int, feature: str) -> Iterator[str]:
    """Yields the answer piece by piece, then records the token usage."""
    started = time.perf_counter()
    try:
        with get_client().messages.stream(
            model=settings.llm_model, max_tokens=16000, system=system, messages=messages
        ) as stream:
            yield from stream.text_stream
            final = stream.get_final_message()
    except anthropic.APIError as error:
        raise friendly_error(error) from error

    record_usage(user_id, feature, final.model, final.usage, time.perf_counter() - started)
    if final.stop_reason != "end_turn":
        raise LLMError("The assistant could not finish this answer.")
