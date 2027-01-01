from uuid import UUID

from app.core.db import pool
from app.services.chunking import chunk_text
from app.services.embeddings import embed_passages
from app.services.pdf import read_pages


def ingest_pdf(data: bytes, title: str, tenant_id: str, allowed_roles: list[str]) -> UUID:
    """PDF -> pages -> chunks -> vectors -> PostgreSQL."""
    chunks = [
        (page_number, chunk)
        for page_number, text in enumerate(read_pages(data), start=1)
        for chunk in chunk_text(text)
    ]
    vectors = embed_passages([chunk for _, chunk in chunks])  # slow part first, outside the transaction

    with pool.connection() as db:  # all rows are saved, or none
        document_id = db.execute(
            "INSERT INTO documents (tenant_id, title, allowed_roles) VALUES (%s, %s, %s) RETURNING id",
            (tenant_id, title, allowed_roles),
        ).fetchone()["id"]
        with db.cursor() as cursor:
            cursor.executemany(
                "INSERT INTO chunks (document_id, page, content, embedding) VALUES (%s, %s, %s, %s)",
                [(document_id, page, chunk, vector) for (page, chunk), vector in zip(chunks, vectors)],
            )
    return document_id
