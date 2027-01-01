from dataclasses import asdict, dataclass

from app.core.db import pool
from app.core.user import User
from app.services.embeddings import embed_query

MIN_SCORE = 0.6  # below this, a chunk is probably about something else


@dataclass
class Chunk:
    id: int
    title: str
    page: int
    content: str
    score: float

    def to_source(self) -> dict:
        return asdict(self)


# The permission check is part of the SQL: a chunk the user may not read never leaves
# the database, so it can never reach the model or the screen.
ALLOWED = "d.tenant_id = %(tenant)s AND d.allowed_roles && %(roles)s::text[]"


def vector_search(question: str, user: User, top_k: int = 5, min_score: float = MIN_SCORE) -> list[Chunk]:
    with pool.connection() as db:
        rows = db.execute(
            f"""
            SELECT c.id, d.title, c.page, c.content, 1 - (c.embedding <=> %(vector)s) AS score
            FROM chunks c JOIN documents d ON d.id = c.document_id
            WHERE {ALLOWED}
            ORDER BY c.embedding <=> %(vector)s
            LIMIT %(top_k)s
            """,
            {"vector": embed_query(question), "tenant": user.tenant_id, "roles": user.roles, "top_k": top_k},
        ).fetchall()
    return [Chunk(**row) for row in rows if row["score"] >= min_score]
