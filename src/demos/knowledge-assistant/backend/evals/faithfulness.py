"""LLM as a judge: is every claim in an answer supported by its sources?"""

from typing import Literal

from pydantic import BaseModel

from app.core.config import settings
from app.services.llm import get_client


class Verdict(BaseModel):
    unsupported_claims: list[str]
    verdict: Literal["faithful", "not faithful"]


def judge(answer: str, sources: str) -> Verdict:
    response = get_client().messages.parse(
        model=settings.llm_model,
        max_tokens=16000,
        system="Check an answer against its sources. List every claim the sources do not support. "
        "The answer is faithful only if that list is empty.",
        messages=[{"role": "user", "content": f"<sources>{sources}</sources>\n<answer>{answer}</answer>"}],
        output_format=Verdict,
    )
    if response.stop_reason != "end_turn" or response.parsed_output is None:
        raise RuntimeError(f"No verdict: {response.stop_reason}")
    return response.parsed_output


if __name__ == "__main__":
    SOURCE = "Every full-time employee receives 24 days of paid annual leave per year."
    print(judge("You get 24 days of paid leave [1].", SOURCE))
    print(judge("You get 30 days of paid leave, plus your birthday [1].", SOURCE))
