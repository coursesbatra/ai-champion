import logging

from app.core.db import pool

logger = logging.getLogger("app.llm")


def record_usage(user_id: int, feature: str, model: str, usage, seconds: float) -> None:
    """Every LLM call is logged and saved: later you can answer "who spends what?"."""
    logger.info(
        "llm_call feature=%s user=%s model=%s in=%s out=%s seconds=%.1f",
        feature, user_id, model, usage.input_tokens, usage.output_tokens, seconds,
    )  # numbers only: never log the question or the documents
    with pool.connection() as db:
        db.execute(
            "INSERT INTO llm_usage (user_id, feature, model, input_tokens, output_tokens, seconds) "
            "VALUES (%s, %s, %s, %s, %s, %s)",
            (user_id, feature, model, usage.input_tokens, usage.output_tokens, seconds),
        )
