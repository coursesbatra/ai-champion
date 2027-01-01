import type { Lesson } from "../types/lesson";
import { demoFiles } from "./demoFiles";

import { uv } from "./common";

const file = demoFiles(
  import.meta.glob<string>("../demos/chapter-02/*", { query: "?raw", import: "default", eager: true }),
  "chapter-02",
);

const lesson: Lesson = {
  subtitle: "your first Python backend, with validation and documentation for free",
  whatIs: {
    summary:
      "FastAPI is a Python framework for APIs. You describe your data with types, and FastAPI validates every request, converts the values and writes the documentation page.",
    terms: [
      { term: "Pydantic", meaning: "Describes and checks data. Like Zod." },
      { term: "route", meaning: "A function that answers one method and URL, such as `GET /employees`." },
      { term: "dependency injection", meaning: "A route says what it needs, and FastAPI provides it." },
      { term: "middleware", meaning: "Code that wraps every request." },
      { term: "OpenAPI / Swagger", meaning: "A description of your API, with a page to try it at `/docs`." },
      { term: "uvicorn", meaning: "The server that runs your FastAPI app." },
    ],
    problemStatement:
      "Build an Employee Management API: list, read, create, update and delete employees. Bad data must be rejected with a clear message, and tests must prove that everything works.",
    goals: [
      "Model data with Pydantic and type hints",
      "Write GET, POST, PUT and DELETE routes with the right status codes",
      "Use dependency injection, and see why it makes tests easy",
      "Try an API in Swagger or Postman",
    ],
  },
  prerequisites: [
    uv,
    { name: "Chapter 1", why: "Functions, classes, type hints and decorators." },
    { name: "Postman (optional)", why: "The page at `/docs` is enough for this chapter.", link: "https://www.postman.com/downloads/" },
  ],
  setup: {
    dependencies: [
      { name: "fastapi", why: "The framework. Pydantic comes with it." },
      { name: "uvicorn", why: "Runs the app, and restarts it when you save." },
      { name: "email-validator", why: "Lets Pydantic check email addresses." },
      { name: "pytest, httpx", why: "Tests, and the HTTP client they use." },
    ],
    commands: [
      { label: "Create the project", command: "uv init --bare --python 3.13 chapter-02\ncd chapter-02" },
      { label: "Add the packages", command: 'uv add fastapi "uvicorn[standard]" email-validator\nuv add --dev pytest httpx' },
    ],
  },
  concepts: [
    {
      title: "Type hints do real work here",
      text: "Python ignores type hints when it runs. Pydantic and FastAPI read them, and turn them into validation. TypeScript types disappear after the build, but these protect you at run time.",
      code: {
        file: "pydantic_demo.py",
        language: "python",
        code: `from pydantic import BaseModel, Field, ValidationError


class Product(BaseModel):
    name: str = Field(min_length=2)
    price: float = Field(gt=0)
    tags: list[str] = []


print(Product(name="Desk", price="99.5"))   # price becomes the number 99.5

try:
    Product(name="X", price=-1)
except ValidationError as error:
    print(error)                            # lists both problems`,
      },
    },
    {
      title: "REST methods and status codes",
      text: "GET reads, POST creates (201), PUT replaces, DELETE removes (204, no body). A missing item is 404. Data that breaks your rules is 422, and FastAPI sends it for you. PUT and DELETE can be repeated without changing the result: they are idempotent.",
    },
    {
      title: "Path, query and body",
      text: "FastAPI looks at the function. A name that is also in the path is a path parameter. A Pydantic model is the request body. Everything else is a query parameter.",
      code: {
        file: "parameters.py",
        language: "python",
        code: `@app.put("/employees/{employee_id}")
def update(
    employee_id: int,          # from the path
    data: EmployeeIn,          # from the JSON body
    notify: bool = False,      # from the query: ?notify=true
) -> Employee: ...`,
      },
    },
    {
      title: "Dependency injection",
      text: "The route does not create its store. It asks for it with `Depends(get_store)`. React context has the same idea: the component does not know where the value comes from. In a test you swap the real store for an empty one.",
    },
    {
      title: "def or async def?",
      text: "FastAPI runs a normal `def` route in a separate thread, so it can wait without blocking others. An `async def` route runs on the event loop: everything slow in it must be awaited. If the library you call is not async, use `def`. This course does.",
    },
  ],
  build: [
    { title: "Describe the data", description: "`EmployeeIn` is what the client sends, `Employee` is what you return. The client can never choose the id.", files: [file("models.py")] },
    { title: "Write the store", description: "All data handling is in one class. Later you can replace it with a database, and the routes stay the same.", files: [file("store.py")] },
    { title: "Write the routes", description: "Each route is short: take validated data, call the store, return a result or a 404.", files: [file("main.py")] },
    {
      title: "Run it and open the docs",
      description: "Open http://localhost:8000/docs. Create an employee, then send a salary of -5 and read the 422 answer.",
      command: "uv run uvicorn main:app --reload",
      tip: "Stop the server with Ctrl+C. Is port 8000 in use? Add `--port 8001`.",
    },
    { title: "Test it", description: "`dependency_overrides` gives every test a fresh, empty store.", files: [file("test_api.py")], command: "uv run pytest", expect: "4 passed" },
  ],
  flow: {
    intro: "One request on its way through FastAPI. Bad data never reaches your function.",
    nodes: [
      { id: "client", label: "Client", icon: "🖥️" },
      { id: "mw", label: "Middleware", icon: "⏱️" },
      { id: "pyd", label: "Pydantic", icon: "🛡️" },
      { id: "route", label: "Route", icon: "⚡" },
      { id: "store", label: "Store", icon: "🗃️" },
    ],
    flows: [
      {
        name: "Create",
        steps: [
          { from: "client", to: "mw", label: "POST /employees with JSON" },
          { from: "mw", to: "pyd", label: "The timer starts, the request continues" },
          { from: "pyd", to: "route", label: "Valid: a typed EmployeeIn object" },
          { from: "route", to: "store", label: "store.create(data)" },
          { from: "store", to: "route", label: "The employee with its new id" },
          { from: "route", to: "client", label: "201 Created" },
        ],
      },
      {
        name: "Bad data",
        steps: [
          { from: "client", to: "mw", label: "POST with salary: -5" },
          { from: "mw", to: "pyd", label: "Check the rules" },
          { from: "pyd", to: "client", label: "422 with the field and the reason" },
        ],
      },
    ],
  },
  interview: [
    { question: "Why FastAPI?", answer: "Validation, serialization and OpenAPI docs come from type hints, so there is little code and it stays correct. It supports async, which fits APIs that wait for LLMs. Trade-off: it gives you no structure, ORM or admin like Django, so you choose those yourself." },
    { question: "What is Pydantic?", answer: "A library that validates and converts data with Python types. FastAPI uses it at the edge of the API. We use the same models later to validate what an LLM returns." },
    { question: "What is dependency injection in FastAPI?", answer: "A route declares what it needs with `Depends`, and FastAPI creates it for each request. Good for database connections, the current user and settings. Tests replace dependencies with `app.dependency_overrides`." },
    { question: "How does async request handling work in FastAPI?", answer: "`async def` routes run on one event loop, and while one waits at an `await`, others continue. Normal `def` routes run in a thread pool. The classic mistake is blocking code inside `async def`: it stops every request." },
    { question: "What is middleware?", answer: "Code around every request and response: logging, timing, CORS. For logic that only some routes need, such as login, a dependency is better, because it is visible in the route." },
  ],
};

export default lesson;
