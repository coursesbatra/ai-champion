"""The most important tests in this project: nobody sees what they may not see."""

from app.services import rag


def ask(client, headers, question):
    """Returns only the sources event, so these tests never call the LLM."""
    body = client.post("/api/chat", json={"question": question}, headers=headers).text
    return body.split("\n\n")[0]


def fake_stream(system, messages, user_id, feature):
    yield "A test answer [1]."


def test_login_is_required(client):
    assert client.get("/api/documents").status_code == 401
    assert client.post("/api/chat", json={"question": "Hi"}).status_code == 401


def test_roles_protect_documents(client, login, monkeypatch):
    monkeypatch.setattr(rag, "stream_text", fake_stream)
    question = "What does a level 4 engineer earn?"
    assert "Salary Bands" in ask(client, login("hana@acme.test"), question)
    assert "Salary Bands" not in ask(client, login("asha@acme.test"), question)


def test_companies_are_isolated(client, login, monkeypatch):
    monkeypatch.setattr(rag, "stream_text", fake_stream)
    gus = login("gus@globex.test")
    assert client.get("/api/documents", headers=gus).json() == []
    assert ask(client, gus, "How many days of annual leave do I get?") == "event: sources\ndata: []"


def test_only_admins_upload_and_delete(client, login):
    asha = login("asha@acme.test")
    files = {"file": ("x.pdf", b"x", "application/pdf")}
    assert client.post("/api/documents/upload", files=files, data={"role": "employee"}, headers=asha).status_code == 403


def test_chats_are_private(client, login, monkeypatch):
    monkeypatch.setattr(rag, "stream_text", fake_stream)
    asha, hana = login("asha@acme.test"), login("hana@acme.test")
    client.post("/api/chat", json={"question": "How much annual leave do I get?"}, headers=asha)
    chat_id = client.get("/api/chats", headers=asha).json()[0]["id"]
    assert len(client.get(f"/api/chats/{chat_id}", headers=asha).json()) == 2
    assert client.get(f"/api/chats/{chat_id}", headers=hana).status_code == 404
