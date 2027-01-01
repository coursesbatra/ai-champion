import time
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Request, status

from models import Employee, EmployeeIn
from store import EmployeeStore, get_store

app = FastAPI(title="Employee Management API")
Store = Annotated[EmployeeStore, Depends(get_store)]


@app.middleware("http")
async def add_timing(request: Request, call_next):
    """Middleware wraps every request, like Express middleware."""
    started = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = f"{time.perf_counter() - started:.4f}"
    return response


def found(employee: Employee | None) -> Employee:
    if employee is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Employee not found")
    return employee


@app.get("/employees")
def list_employees(store: Store, department: str | None = None) -> list[Employee]:
    return store.list(department)


@app.get("/employees/{employee_id}")
def get_employee(employee_id: int, store: Store) -> Employee:
    return found(store.get(employee_id))


@app.post("/employees", status_code=status.HTTP_201_CREATED)
def create_employee(data: EmployeeIn, store: Store) -> Employee:
    return store.create(data)


@app.put("/employees/{employee_id}")
def update_employee(employee_id: int, data: EmployeeIn, store: Store) -> Employee:
    return found(store.update(employee_id, data))


@app.delete("/employees/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: int, store: Store) -> None:
    if not store.delete(employee_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Employee not found")
