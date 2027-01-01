"""Tests the graph with a scripted model: no network, no cost."""

from types import SimpleNamespace
from uuid import uuid4

import pytest

from app.core.db import pool
from app.core.user import find_user
from app.services import agent


class Block(SimpleNamespace):
    def to_dict(self) -> dict:
        return dict(self.__dict__)


def reply(stop_reason: str, **block):
    usage = SimpleNamespace(input_tokens=1, output_tokens=1)
    return SimpleNamespace(stop_reason=stop_reason, model="fake", usage=usage, content=[Block(**block)])


@pytest.fixture
def scripted(monkeypatch):
    replies = [
        reply("tool_use", type="tool_use", id="t1", name="create_action_item", input={"title": "Book leave"}),
        reply("end_turn", type="text", text="Finished."),
    ]
    fake = SimpleNamespace(messages=SimpleNamespace(create=lambda **_: replies.pop(0)))
    monkeypatch.setattr(agent, "get_client", lambda: fake)


def count_items() -> int:
    with pool.connection() as db:
        return db.execute("SELECT count(*) AS n FROM action_items").fetchone()["n"]


@pytest.mark.parametrize(("approved", "created"), [(True, 1), (False, 0)])
def test_nothing_is_created_without_approval(client, scripted, approved, created):
    with pool.connection() as db:
        user = find_user(db, "asha@acme.test")
    thread_id, before = str(uuid4()), count_items()

    result = agent.start("Remind me to book leave", user, thread_id)
    assert result["status"] == "needs_approval"
    assert count_items() == before

    assert agent.resume(approved, user, thread_id) == {"status": "done", "answer": "Finished."}
    assert count_items() == before + created

    with pytest.raises(LookupError):  # the same approval cannot be used twice
        agent.resume(True, user, thread_id)
