"""These tests need the database from .env, with the two sample PDFs ingested."""

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="session")
def login(client):
    def _login(email: str) -> dict:
        response = client.post("/api/login", data={"username": email, "password": "learn-ai-2027"})
        assert response.status_code == 200
        return {"Authorization": f"Bearer {response.json()['access_token']}"}

    return _login
