from app.core.db import pool
from app.core.user import User
from app.services.retrieval import ALLOWED, Chunk, vector_search

RRF_K = 60  # the usual constant for reciprocal rank fusion


def keyword_search(question: str, user: User, top_k: int = 5) -> list[Chunk]:
    """PostgreSQL full-text search: strong at exact words such as VPN-809."""
    with pool.connection() as db:
        rows = db.execute(
            f"""
            WITH query AS (
              -- 'vpn & 809' -> 'vpn | 809': a chunk may match some of the words
              SELECT replace(plainto_tsquery('english', %(question)s)::text, '&', '|')::tsquery AS words
            )
            SELECT c.id, d.title, c.page, c.content, ts_rank(c.search, query.words) AS score
            FROM query, chunks c JOIN documents d ON d.id = c.document_id
            WHERE {ALLOWED} AND c.search @@ query.words
            ORDER BY score DESC
            LIMIT %(top_k)s
            """,
            {"question": question, "tenant": user.tenant_id, "roles": user.roles, "top_k": top_k},
        ).fetchall()
    return [Chunk(**row) for row in rows]


def hybrid_search(question: str, user: User, top_k: int = 5) -> list[Chunk]:
    """Runs both searches and merges them by rank: 1st place counts more than 5th."""
    scores: dict[int, float] = {}
    chunks: dict[int, Chunk] = {}
    for results in (vector_search(question, user, top_k * 2), keyword_search(question, user, top_k * 2)):
        for rank, chunk in enumerate(results, start=1):
            chunks.setdefault(chunk.id, chunk)
            scores[chunk.id] = scores.get(chunk.id, 0) + 1 / (RRF_K + rank)

    best = sorted(scores, key=scores.__getitem__, reverse=True)[:top_k]
    for chunk_id in best:
        chunks[chunk_id].score = scores[chunk_id]
    return [chunks[chunk_id] for chunk_id in best]
