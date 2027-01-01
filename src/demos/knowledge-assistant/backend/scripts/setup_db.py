"""Creates the tables and three demo users. Run: uv run python -m scripts.setup_db"""

from pathlib import Path

import psycopg
from pwdlib import PasswordHash

from app.core.config import settings

USERS = [
    ("asha@acme.test", "acme", ["employee"]),
    ("hana@acme.test", "acme", ["employee", "hr", "admin"]),
    ("gus@globex.test", "globex", ["employee", "admin"]),
]
DEMO_PASSWORD = "learn-ai-2027"  # demo users only: never do this in production


def main() -> None:
    password_hash = PasswordHash.recommended().hash(DEMO_PASSWORD)
    with psycopg.connect(settings.database_url) as db:
        db.execute(Path("db/schema.sql").read_text(encoding="utf-8"))
        for email, tenant_id, roles in USERS:
            db.execute(
                "INSERT INTO users (email, password_hash, tenant_id, roles) VALUES (%s, %s, %s, %s) "
                "ON CONFLICT (email) DO NOTHING",
                (email, password_hash, tenant_id, roles),
            )
    print("Database is ready")


if __name__ == "__main__":
    main()
