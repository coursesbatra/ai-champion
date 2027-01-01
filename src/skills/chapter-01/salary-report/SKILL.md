---
name: salary-report
description: "Builds the chapter 1 project: 12 small Python exercises with tests, and a command line program that writes a salary report for one department. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Salary Report and Python Exercises

**Goal:** HR needs a salary report. Your program reads `employees.json`, keeps one department, calculates the average salary and writes `report.json`. Before that, you warm up with 12 small exercises that tests check for you.

This is the "What you will build" project of chapter 1 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

## 1. Ask first

The mode can come with the command: `/salary-report demo` or `/salary-report practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now |

## 2. Stack

- Python 3.13 with uv only: `uv init --bare --python 3.13`, `uv add`, `uv run`. Never pip or a manual virtual environment.
- only the standard library: `argparse`, `json`, `pathlib`
- `pytest` for tests (development).

## 3. Specification

**Part 1: exercises.** `exercises.py` has 12 functions that raise `NotImplementedError`, each with a docstring that says what to do:
`full_name` (f-string), `evens` (list comprehension), `unique_sorted` (set), `word_count` (dictionary), `min_max` (tuple), `last_three` (slicing), `grade` (80+ A, 60+ B, else C), `safe_divide` (`None` for zero), `by_salary` (lambda, highest first), `Counter` (class), `countdown` (generator), `shout` (decorator, upper case).
There is one test per exercise. In demo mode, write working solutions. In practise mode, leave them for the learner.

**Part 2: salary report.**
- `employees.json`: Asha 95000, Ben 105000 and Elena 88000 in Engineering, Chloe 62000 in HR, Dev 78000 in Finance.
- `uv run python report.py <department> [--input FILE] [--output FILE]`. Upper and lower case do not matter.
- `load_employees` reads the file, `build_report` only calculates, `main` handles the command line.
- `report.json` has `department`, `headcount`, `average_salary` (two decimals) and `employees` (names, sorted).
- An unknown department or a missing file prints `Error: ...`, ends with exit code 1, and writes no report.

## 4. Structure

In the project folder:

```
├── exercises.py
├── test_exercises.py
├── employees.json
├── report.py
└── test_report.py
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

1. Exercises 1 to 9: lists, sets, dictionaries, tuples, errors, lambda. One at a time.
2. Exercises 10 to 12: class, generator, decorator. Go slowly, FastAPI and streaming use these ideas.
3. Write `load_employees` with `with`.
4. Write `build_report`. Compare the comprehension with `filter` and `map`.
5. Add the command line with `argparse`, and the two errors.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: add `--min-salary`.

## 8. Verify

1. `uv run pytest` is green.
2. `uv run python report.py engineering` prints `Saved report.json: 3 people, average 96000.0`.
3. `uv run python report.py marketing` prints `Error: No employees found in department: marketing`.
