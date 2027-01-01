from fastapi.testclient import TestClient

import llm
from main import app

client = TestClient(app)


def test_history_is_sent_on_the_second_turn(monkeypatch):
    seen = []

    def fake_ask(messages, model):  # no network and no cost in tests
        seen.append(messages)
        return llm.Answer("Hello!", "fake", 10, 5)

    monkeypatch.setattr(llm, "ask", fake_ask)
    first = client.post("/chat", json={"message": "Hi"}).json()
    client.post("/chat", json={"message": "Again", "conversation_id": first["conversation_id"]})

    assert first["usage"] == {"input_tokens": 10, "output_tokens": 5}
    assert [m["role"] for m in seen[1]] == ["user", "assistant", "user"]


def test_provider_errors_become_clean_http_errors(monkeypatch):
    def failing_ask(messages, model):
        raise llm.LLMError(429, "Too many requests")

    monkeypatch.setattr(llm, "ask", failing_ask)
    assert client.post("/chat", json={"message": "Hi"}).status_code == 429
