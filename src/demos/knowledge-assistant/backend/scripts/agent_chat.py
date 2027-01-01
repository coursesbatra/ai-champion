"""Run: uv run --env-file .env python -m scripts.agent_chat"""

from uuid import uuid4

from app.core.db import pool
from app.core.user import find_user
from app.services import agent


def main() -> None:
    with pool:
        with pool.connection() as db:
            user = find_user(db, "asha@acme.test")
        if user is None:
            raise SystemExit("Run scripts.setup_db first")
        while message := input("\nYou (Enter to quit): ").strip():
            thread_id = str(uuid4())
            result = agent.start(message, user, thread_id)
            while result["status"] == "needs_approval":
                for action in result["actions"]:
                    print(f"The agent wants to run {action['tool']}: {action['arguments']}")
                approved = input("Allow it? (y/n) ").strip().lower() == "y"
                result = agent.resume(approved, user, thread_id)
            print(f"\nAssistant: {result['answer']}")


if __name__ == "__main__":
    main()
