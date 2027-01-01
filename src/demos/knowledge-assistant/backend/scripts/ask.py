"""Run: uv run --env-file .env python -m scripts.ask "How many days of leave do I get?" """

import argparse

from app.core.db import pool
from app.core.user import find_user
from app.services.rag import stream_answer
from app.services.retrieval import vector_search


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("question")
    parser.add_argument("--user", default="asha@acme.test")
    parser.add_argument("--search-only", action="store_true", help="show the chunks, do not call the LLM")
    args = parser.parse_args()

    with pool:
        with pool.connection() as db:
            user = find_user(db, args.user)
        if user is None:
            raise SystemExit(f"Unknown user: {args.user}")

        chunks = vector_search(args.question, user)
        if not args.search_only:
            for text in stream_answer(args.question, chunks, user):
                print(text, end="", flush=True)
            print()
        print("\nSources:")
        for number, chunk in enumerate(chunks, start=1):
            print(f"  [{number}] {chunk.title}, page {chunk.page} (score {chunk.score:.2f})")


if __name__ == "__main__":
    main()
