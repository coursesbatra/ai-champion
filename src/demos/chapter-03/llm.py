from dataclasses import dataclass
from typing import Literal

import anthropic

MODELS = {"best": "claude-opus-5-6", "fast": "claude-haiku-5-5"}
ModelChoice = Literal["best", "fast"]

SYSTEM_PROMPT = (
    "You are a friendly tutor for frontend developers who are learning AI engineering. "
    "Answer in at most 150 words and compare with JavaScript when it helps."
)


class LLMError(Exception):
    """One error type for our API, whatever went wrong at the provider."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code


@dataclass
class Answer:
    text: str
    model: str
    input_tokens: int
    output_tokens: int


def ask(messages: list[dict], model: ModelChoice) -> Answer:
    try:
        # Anthropic() finds the credentials by itself. Never write a key in the code.
        # The SDK already retries rate limits and network errors twice.
        response = anthropic.Anthropic().messages.create(
            model=MODELS[model],
            max_tokens=16000,
            system=SYSTEM_PROMPT,
            messages=messages,
        )
    except anthropic.AuthenticationError:
        raise LLMError(500, "The server's LLM credentials are not valid")
    except anthropic.RateLimitError:
        raise LLMError(429, "Too many requests, please try again in a minute")
    except anthropic.APIStatusError as error:
        raise LLMError(502, f"The LLM provider returned an error ({error.status_code})")
    except anthropic.APIConnectionError:
        raise LLMError(503, "Could not reach the LLM provider")

    if response.stop_reason == "refusal":
        raise LLMError(422, "The model declined to answer this question")

    # content is a list of blocks (text, thinking, tool calls...): keep the text only.
    text = "".join(block.text for block in response.content if block.type == "text")
    return Answer(text, response.model, response.usage.input_tokens, response.usage.output_tokens)
