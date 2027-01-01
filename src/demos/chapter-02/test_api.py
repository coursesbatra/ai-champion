import pytest
from fastapi.testclient import TestClient

from main import app
from store import EmployeeStore, get_store

ASHA = {"name": "Asha", "email": "asha@example.com", "department": "HR", "salary": 62000}


@pytest.fixture
def client():
    fresh = EmployeeStore()
    app.dependency_overrides[get_store] = lambda: fresh  # dependency injection pays off here
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_create_then_read(client):
    created = client.post("/employees", json=ASHA)
    assert created.status_code == 201
    assert client.get(f"/employees/{created.json()['id']}").json()["name"] == "Asha"


def test_update_and_delete(client):
    client.post("/employees", json=ASHA)
    updated = client.put("/employees/1", json={**ASHA, "salary": 70000})
    assert updated.json()["salary"] == 70000
    assert client.delete("/employees/1").status_code == 204
    assert client.get("/employees/1").status_code == 404


def test_filter_by_department(client):
    client.post("/employees", json=ASHA)
    client.post("/employees", json={**ASHA, "department": "Finance"})
    assert len(client.get("/employees?department=HR").json()) == 1


def test_bad_data_is_rejected(client):
    response = client.post("/employees", json={**ASHA, "salary": -5})
    assert response.status_code == 422
