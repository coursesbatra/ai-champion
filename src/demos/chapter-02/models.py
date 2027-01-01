from pydantic import BaseModel, EmailStr, Field


class EmployeeIn(BaseModel):
    """What the client sends. Bad data never reaches our code: FastAPI answers 422."""

    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    department: str = Field(min_length=2, max_length=40)
    salary: float = Field(gt=0)


class Employee(EmployeeIn):
    """What the API returns: the same fields plus the id."""

    id: int
