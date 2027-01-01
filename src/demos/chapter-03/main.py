from uuid import uuid4

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

import llm

app = FastAPI(title="AI chatbot API")

# conversation id -> messages. In memory for now: a restart forgets everything.
conversations: dict[str, list[dict]] = {}


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    conversation_id: str | None = None
    model: llm.ModelChoice = "best"


class Usage(BaseModel):
    input_tokens: int
    output_tokens: int


class ChatResponse(BaseModel):
    conversation_id: str
    answer: str
    model: str
    usage: Usage


@app.post("/chat")
def chat(request: ChatRequest) -> ChatResponse:
    conversation_id = request.conversation_id or str(uuid4())
    history = conversations.get(conversation_id, [])
    messages = [*history, {"role": "user", "content": request.message}]

    try:
        answer = llm.ask(messages, request.model)
    except llm.LLMError as error:
        raise HTTPException(error.status_code, str(error))

    # Save only after success, so a failed call never leaves half a turn in the history.
    conversations[conversation_id] = [*messages, {"role": "assistant", "content": answer.text}]
    return ChatResponse(
        conversation_id=conversation_id,
        answer=answer.text,
        model=answer.model,
        usage=Usage(input_tokens=answer.input_tokens, output_tokens=answer.output_tokens),
    )
