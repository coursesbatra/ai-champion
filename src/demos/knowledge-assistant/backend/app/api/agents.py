from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from langgraph.errors import GraphRecursionError
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser
from app.core.limits import limit_llm_calls
from app.services import agent
from app.services.llm import LLMError

router = APIRouter(prefix="/api/agents", tags=["agents"], dependencies=[Depends(limit_llm_calls)])


class AgentRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class Approval(BaseModel):
    approved: bool


def respond(run, thread_id: UUID) -> dict:
    try:
        return {"thread_id": thread_id, **run()}
    except LookupError as error:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(error)) from error
    except GraphRecursionError as error:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "The agent needed too many steps") from error
    except LLMError as error:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, str(error)) from error


@router.post("/execute")
def execute(request: AgentRequest, user: CurrentUser) -> dict:
    thread_id = uuid4()
    return respond(lambda: agent.start(request.message, user, str(thread_id)), thread_id)


@router.post("/{thread_id}/approval")
def approve(thread_id: UUID, approval: Approval, user: CurrentUser) -> dict:
    return respond(lambda: agent.resume(approval.approved, user, str(thread_id)), thread_id)
