import type { Lesson } from "../types/lesson";
import { demoFiles } from "./demoFiles";

import { uv } from "./common";

const file = demoFiles(
  import.meta.glob<string>("../demos/chapter-01/*", { query: "?raw", import: "default", eager: true }),
  "chapter-01",
);

const lesson: Lesson = {
  subtitle: "you already know how to program, you only learn a new spelling",
  whatIs: {
    summary:
      "Python is the main language of AI. You do not start from zero: variables, functions, classes and async work almost like in JavaScript. In this chapter you learn the differences.",
    terms: [
      { term: "list / dict", meaning: "Like an array and an object." },
      { term: "tuple / set", meaning: "A list you cannot change, and a collection without duplicates." },
      { term: "comprehension", meaning: "`map` and `filter` in one line." },
      { term: "module", meaning: "One `.py` file. You import it like an ES module." },
      { term: "virtual environment", meaning: "The packages of one project, like `node_modules`." },
      { term: "type hint", meaning: "Like a TypeScript type, but Python does not check it when it runs." },
    ],
    problemStatement:
      "HR needs a salary report. Your program reads `employees.json`, keeps one department, calculates the average salary and writes `report.json`. Before that, you warm up with 12 small exercises that tests check for you.",
    goals: [
      "Read and write everyday Python with confidence",
      "Use lists, tuples, sets, dictionaries and comprehensions",
      "Handle errors with try / except",
      "Understand decorators and generators: FastAPI and LLM streaming use them",
      "Start a project with uv and run tests with pytest",
    ],
  },
  prerequisites: [
    uv,
    { name: "VS Code + Python extension", why: "Autocomplete, type checks and debugging.", link: "https://marketplace.visualstudio.com/items?itemName=ms-python.python" },
    { name: "JavaScript", why: "You compare every idea with something you already know." },
  ],
  setup: {
    dependencies: [{ name: "pytest", why: "Runs the tests, like Vitest or Jest." }],
    commands: [
      { label: "Create the project (uv downloads Python if you do not have it)", command: "uv init --bare --python 3.13 chapter-01\ncd chapter-01" },
      { label: "Add the test tool", command: "uv add --dev pytest" },
    ],
    note: "`pyproject.toml` is your package.json and `uv.lock` is your package-lock.json. `uv run` uses the right environment by itself, so you never need to activate anything.",
  },
  concepts: [
    {
      title: "Indentation instead of braces",
      text: "A colon opens a block and four spaces keep you inside it. There is no `const` or `let`, and names use snake_case. `None` is null, and `True` and `False` start with a capital letter.",
      code: {
        file: "basics.py",
        language: "python",
        code: `name = "Asha"            # const name = "Asha"
score = 72

if score >= 80:          # if (score >= 80) {
    print("Great")
elif score >= 60:        # } else if (...) {
    print(f"Good, {name}")   # \`Good, \${name}\`
else:
    print("Keep going")

for index, letter in enumerate("abc"):   # like forEach((letter, index) => ...)
    print(index, letter)`,
      },
    },
    {
      title: "The four collections",
      text: "Watch out: `user[\"age\"]` raises an error if the key is missing, while JavaScript returns undefined. Use `.get()` when a key is optional. Also, an empty list is falsy in Python!",
      code: {
        file: "data_structures.py",
        language: "python",
        code: `numbers = [3, 1, 2]                  # list: ordered, can change
point = (10, 20)                     # tuple: ordered, cannot change
tags = {"ai", "web", "ai"}           # set: no duplicates -> {"ai", "web"}
user = {"name": "Asha", "age": 31}   # dict: key -> value

numbers[-1]                  # 2, the last item
numbers[:2]                  # [3, 1], like slice(0, 2)
user.get("email", "none")    # "none", no error
x, y = point                 # destructuring

doubled = [n * 2 for n in numbers if n > 1]   # [6, 4]
lengths = {word: len(word) for word in tags}  # a dict comprehension`,
      },
    },
    {
      title: "Functions, classes and errors",
      text: "Arguments can have names and defaults. Methods get the object as their first argument, `self`, which plays the role of `this`. You catch specific errors by type.",
      code: {
        file: "shapes.py",
        language: "python",
        code: `class Employee:
    def __init__(self, name: str, salary: float = 0) -> None:   # constructor
        self.name = name
        self.salary = salary

    def describe(self) -> str:
        return f"{self.name}: {self.salary}"


class Manager(Employee):                     # extends
    def describe(self) -> str:
        return super().describe() + " (manager)"


print(Manager("Ben", salary=90000).describe())

try:
    int("abc")
except ValueError as error:                  # catch only this kind of error
    print("Not a number:", error)
finally:
    print("Always runs")`,
      },
    },
    {
      title: "Decorators and generators",
      text: "A decorator wraps a function, like a higher-order component. In the next chapter `@app.get(\"/\")` is one. A generator gives one value at a time with `yield`, like `function*`. In chapter 7 you stream an LLM answer with it.",
      code: {
        file: "advanced.py",
        language: "python",
        code: `def log_calls(func):
    def wrapper(*args, **kwargs):            # (...args), plus named arguments
        print(f"calling {func.__name__}")
        return func(*args, **kwargs)
    return wrapper


@log_calls                                   # the same as: greet = log_calls(greet)
def greet(name):
    return f"Hi {name}"


def stream_words(text):
    for word in text.split():
        yield word                           # pauses here until the next value is needed


print(greet("Sam"))
for word in stream_words("one word at a time"):
    print(word)`,
      },
    },
    {
      title: "async and await",
      text: "The keywords are the same. One big difference: calling an async function does nothing until you await it. You also start the event loop yourself, with `asyncio.run()`.",
      code: {
        file: "async_demo.py",
        language: "python",
        code: `import asyncio


async def load(name: str) -> str:
    await asyncio.sleep(1)                   # like: await new Promise(r => setTimeout(r, 1000))
    return f"{name} loaded"


async def main() -> None:
    results = await asyncio.gather(load("users"), load("orders"))   # Promise.all
    print(results)                           # after 1 second, not 2


asyncio.run(main())`,
      },
    },
  ],
  build: [
    {
      title: "Add the exercises and their tests",
      description: "Create both files in `chapter-01`. Every function has a comment that says what it must do.",
      files: [file("exercises.py"), file("test_exercises.py")],
    },
    {
      title: "Make the tests green, one by one",
      description: "All 12 tests fail at first. That is the plan. Solve one exercise, save, and run the tests again. The Learn step has everything you need.",
      command: "uv run pytest            # all tests\nuv run pytest -k evens   # only one",
      expect: "12 passed",
      tip: "Stuck for more than 15 minutes? Open the solution of that one exercise in the last step, close it, and write it yourself.",
    },
    {
      title: "Write the salary report program",
      description: "`load_employees` reads, `build_report` calculates, and `main` handles the command line. Because they are separate, you can test the calculation without any file.",
      files: [file("employees.json"), file("report.py")],
    },
    {
      title: "Run it",
      description: "Try a department that exists, then one that does not.",
      command: "uv run python report.py engineering\nuv run python report.py marketing",
      expect: "Saved report.json: 3 people, average 96000.0\nError: No employees found in department: marketing",
    },
    {
      title: "Compare with the solutions",
      description: "Your version can look different and still be right. Look for shorter or clearer ways to say the same thing.",
      files: [file("solutions.py")],
    },
  ],
  flow: {
    intro: "What happens when you run `report.py`.",
    nodes: [
      { id: "you", label: "Terminal", icon: "⌨️" },
      { id: "main", label: "main()", icon: "🎬" },
      { id: "load", label: "load_employees", icon: "📂" },
      { id: "build", label: "build_report", icon: "🧮" },
      { id: "out", label: "report.json", icon: "📄" },
    ],
    flows: [
      {
        name: "Success",
        steps: [
          { from: "you", to: "main", label: "python report.py engineering" },
          { from: "main", to: "load", label: "Open employees.json" },
          { from: "load", to: "main", label: "A list of dictionaries" },
          { from: "main", to: "build", label: "Filter by department, calculate the average" },
          { from: "build", to: "main", label: "The report dictionary" },
          { from: "main", to: "out", label: "json.dumps and save" },
        ],
      },
      {
        name: "Unknown department",
        steps: [
          { from: "you", to: "main", label: "python report.py marketing" },
          { from: "main", to: "build", label: "No employee matches" },
          { from: "build", to: "main", label: "raise ValueError" },
          { from: "main", to: "you", label: "except catches it: a clear message, no file" },
        ],
      },
    ],
  },
  interview: [
    { question: "List vs tuple?", answer: "Both are ordered. A list can change, a tuple cannot. Use a tuple for a fixed group of values, such as a point or several return values. A tuple of hashable values can also be a dictionary key, a list cannot." },
    { question: "Dictionary vs set?", answer: "Both use hashing, so looking something up is fast, even with many items. A dictionary stores a value for each key. A set stores only unique keys: use it to remove duplicates or to ask `x in items`." },
    { question: "What is a decorator?", answer: "A function that takes a function and returns a new one, usually to add something before or after it: logging, caching, access checks. `@log` above `def f` means `f = log(f)`. Use `functools.wraps` to keep the original name." },
    { question: "What is a generator and when do you use it?", answer: "A function with `yield`. It produces values one at a time and pauses in between, so it does not keep everything in memory. Good for big files and for streams such as LLM tokens." },
    { question: "Async vs sync in Python?", answer: "Sync code blocks its thread while it waits. Async code gives control back to the event loop at each `await`, so one thread can wait for many network calls. It helps with waiting (I/O), not with heavy calculation." },
  ],
};

export default lesson;
