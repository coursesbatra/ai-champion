---
name: employee-api
description: "Builds the chapter 2 project: a FastAPI CRUD API for employees with Pydantic validation, dependency injection, middleware and tests. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Employee Management API

**Goal:** Build an Employee Management API: list, read, create, update and delete employees. Bad data must be rejected with a clear message, and tests must prove that everything works.

This is the "What you will build" project of chapter 2 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

## 1. Ask first

The mode can come with the command: `/employee-api demo` or `/employee-api practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now |

## 2. Stack

- Python 3.13 with uv only: `uv init --bare --python 3.13`, `uv add`, `uv run`. Never pip or a manual virtual environment.
- `fastapi`, `uvicorn[standard]`, `email-validator`
- `httpx` (development)
- `pytest` for tests (development).

## 3. Specification

- `EmployeeIn`: `name` (2 to 80 characters), `email` (`EmailStr`), `department` (2 to 40), `salary` (above 0). `Employee` is the same plus `id`. The client can never choose the id.
- `GET /employees?department=`, `GET /employees/{id}`, `POST /employees` (201), `PUT /employees/{id}`, `DELETE /employees/{id}` (204).
- Bad data: 422, FastAPI does it. Unknown id: 404 `Employee not found`.
- `EmployeeStore` keeps the data in memory. Routes get it with `Depends(get_store)`, so tests can swap it.
- Middleware adds the header `X-Process-Time`.

## 4. Structure

In the project folder:

```
├── models.py
├── store.py
├── main.py
└── test_api.py
```

Also create `.gitignore`: `.env`, `.venv`, `__pycache__`.

## 5. Rules

- Files that already exist belong to the learner. Read them first, and ask before you change or replace one.
- Type hints everywhere, small functions with one job, comments only for the "why".
- Stay inside the specification. Name extra ideas at the end, do not build them.

## 6. Demo mode

1. Show the plan in five lines at most, then build the whole project.
2. Run the tests and every check from "Verify". Fix what fails. Never report a check that you did not run.
3. Show the real output, and the exact command to run it again.
4. Explain the code in the order the data flows, with links to the files. Stop after the three most important ideas.
5. Suggest one small change that the learner can make alone.

## 7. Practise mode

You are a coach. The learner writes the code.

- Create only the folders, the packages, the sample data and the tests. The tests are the goal, and they fail at first.
- Give **one** task at a time from the list below. Explain why it matters, then wait.
- When the learner is stuck, help in this order: a question, a hint, a similar small example. Show the solution only
  when the learner asks for it.
- When a task is done, read the code and run its tests. Say what is good first, then at most two improvements.
- Never write the learner's code without being asked.

1. Write the two models. Compare Pydantic with Zod.
2. Write the store, without any FastAPI code in it.
3. Add GET and POST with the right status codes.
4. Add PUT and DELETE, and one place for the 404.
5. Use `Depends`, then explain what `dependency_overrides` does in the tests.
6. Add the middleware.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: add PATCH with `model_dump(exclude_unset=True)`.

## 8. Verify

1. `uv run pytest` is green: create and read, update and delete, 404, 422 for a salary of -5.
2. `uv run uvicorn main:app --reload`, then open http://localhost:8000/docs and try all five endpoints.
3. Every response has the header `X-Process-Time`.
