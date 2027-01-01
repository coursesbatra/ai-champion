from pathlib import Path
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Form, HTTPException, UploadFile, status

from app.core.auth import AdminUser, CurrentUser
from app.core.db import pool
from app.services.ingest import ingest_pdf
from app.services.pdf import InvalidPdf

router = APIRouter(prefix="/api/documents", tags=["documents"])
MAX_BYTES = 10 * 1024 * 1024


@router.get("")
def list_documents(user: CurrentUser) -> list[dict]:
    with pool.connection() as db:
        return db.execute(
            "SELECT id, title, allowed_roles, created_at FROM documents "
            "WHERE tenant_id = %s AND allowed_roles && %s::text[] ORDER BY title",
            (user.tenant_id, user.roles),
        ).fetchall()


@router.post("/upload", status_code=status.HTTP_201_CREATED)
def upload_document(file: UploadFile, role: Annotated[str, Form(pattern="^[a-z]{2,20}$")], admin: AdminUser) -> dict:
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(status.HTTP_413_CONTENT_TOO_LARGE, "The PDF must be smaller than 10 MB")
    try:
        # The tenant comes from the login, never from the request.
        document_id = ingest_pdf(data, Path(file.filename or "Untitled").stem, admin.tenant_id, [role])
    except InvalidPdf as error:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(error)) from error
    return {"id": document_id}


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(document_id: UUID, admin: AdminUser) -> None:
    with pool.connection() as db:
        deleted = db.execute(
            "DELETE FROM documents WHERE id = %s AND tenant_id = %s", (document_id, admin.tenant_id)
        ).rowcount
    if not deleted:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Document not found")
