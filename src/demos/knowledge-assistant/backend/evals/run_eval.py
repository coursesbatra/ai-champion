"""Compares retrieval before and after. Run: uv run python -m evals.run_eval"""

import json
from pathlib import Path

from app.core.db import pool
from app.core.user import User, find_user
from app.services.hybrid import hybrid_search
from app.services.retrieval import vector_search

CASES = json.loads(Path("evals/questions.json").read_text(encoding="utf-8"))


def evaluate(search, user: User, top_k: int = 3) -> tuple[float, float]:
    """hit rate = how often the right page is in the top 3. MRR = how high it is (1 = always first)."""
    hits, reciprocal_ranks = 0, 0.0
    for case in CASES:
        results = search(case["question"], user, top_k)
        ranks = [i for i, c in enumerate(results, start=1) if (c.title, c.page) == (case["title"], case["page"])]
        if ranks:
            hits += 1
            reciprocal_ranks += 1 / ranks[0]
        else:
            print(f"  {search.__name__} missed: {case['question']}")
    return hits / len(CASES), reciprocal_ranks / len(CASES)


def main() -> None:
    with pool:
        with pool.connection() as db:
            user = find_user(db, "asha@acme.test")
        for search in (vector_search, hybrid_search):
            hit_rate, mrr = evaluate(search, user)
            print(f"{search.__name__:<14} hit rate {hit_rate:.0%}   MRR {mrr:.2f}")


if __name__ == "__main__":
    main()
