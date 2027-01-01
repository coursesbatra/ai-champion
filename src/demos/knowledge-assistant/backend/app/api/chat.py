import json
from collections.abc import Iterator
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from psycopg.types.json import Jsonb
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser
from app.core.db import pool
from app.core.limits import limit_llm_calls
from app.services.hybrid import hybrid_search
from app.services.llm import LLMError
from app.services.rag import stream_answer

router = APIRouter(prefix="/api", tags=["chat"])


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    chat_id: UUID | None = None


def load_messages(chat_id: UUID, user: CurrentUser) -> list[dict]:
    with pool.connection() as db:
        if not db.execute("SELECT 1 FROM chats WHERE id = %s AND user_id = %s", (chat_id, user.id)).fetchone():
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Chat not found")
        return db.execute(
            "SELECT role, content, sources FROM messages WHERE chat_id = %s ORDER BY id", (chat_id,)
        ).fetchall()


def event(name: str, data: object) -> str:
    """One Server-Sent Event: a name, a line of JSON and an empty line."""
    return f"event: {name}\ndata: {json.dumps(data)}\n\n"


@router.post("/chat", dependencies=[Depends(limit_llm_calls)])
def chat(request: ChatRequest, user: CurrentUser) -> StreamingResponse:
    history = load_messages(request.chat_id, user) if request.chat_id else []
    chunks = hybrid_search(request.question, user)
    sources = [chunk.to_source() for chunk in chunks]
    recent = [{"role": m["role"], "content": m["content"]} for m in history[-10:]]

    def events() -> Iterator[str]:
        yield event("sources", sources)
        answer = ""
        try:
            for text in stream_answer(request.question, chunks, user, recent):
                answer += text
                yield event("text", text)
        except LLMError as error:
            yield event("error", str(error))  # the status 200 is already sent, so errors are events
            return
        yield event("done", {"chat_id": save_turn(request, user, answer, sources)})

    return StreamingResponse(events(), media_type="text/event-stream", headers={"Cache-Control": "no-cache"})


def save_turn(request: ChatRequest, user: CurrentUser, answer: str, sources: list[dict]) -> str:
    with pool.connection() as db:
        chat_id = request.chat_id
        if chat_id is None:
            chat_id = db.execute(
                "INSERT INTO chats (user_id, title) VALUES (%s, %s) RETURNING id", (user.id, request.question[:60])
            ).fetchone()["id"]
        insert = "INSERT INTO messages (chat_id, role, content, sources) VALUES (%s, %s, %s, %s)"
        db.execute(insert, (chat_id, "user", request.question, Jsonb([])))
        db.execute(insert, (chat_id, "assistant", answer, Jsonb(sources)))
    return str(chat_id)


@router.get("/chats")
def list_chats(user: CurrentUser) -> list[dict]:
    with pool.connection() as db:
        return db.execute(
            "SELECT id, title, created_at FROM chats WHERE user_id = %s ORDER BY created_at DESC LIMIT 50", (user.id,)
        ).fetchall()


@router.get("/chats/{chat_id}")
def get_chat(chat_id: UUID, user: CurrentUser) -> list[dict]:
    return load_messages(chat_id, user)
