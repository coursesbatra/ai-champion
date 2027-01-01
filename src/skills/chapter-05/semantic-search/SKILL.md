---
name: semantic-search
description: "Builds the chapter 5 project: semantic search over 50 technical questions with local embeddings, next to a keyword search to compare. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Semantic Search vs Keyword Search

**Goal:** Create a knowledge base with 50 technical questions. For a new question, find the closest ones. Run keyword search next to it and compare the results.

This is the "What you will build" project of chapter 5 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

## 1. Ask first

The mode can come with the command: `/semantic-search demo` or `/semantic-search practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now |

## 2. Stack

- Python 3.13 with uv only: `uv init --bare --python 3.13`, `uv add`, `uv run`. Never pip or a manual virtual environment.
- `fastembed` with `BAAI/bge-small-en-v1.5` (384 numbers, free, runs locally), `numpy`
- `pytest` for tests (development).

## 3. Specification

- `questions.json`: 50 different technical questions from the daily work of a web developer. One of them is `How do I make a website load faster?`.
- `embed(texts)` returns one row per text. Write `cosine_similarity(a, b)` by hand with numpy, do not use a library function.
- `semantic_search(query, vectors, top_k=3)` compares the query with every question.
- `keyword_search(query, top_k=3)` counts the words that both texts share.
- `uv run python search.py` embeds the questions once, then asks for queries until the user presses Enter on an empty line. It prints both result lists with scores.
- No LLM and no key are needed.

## 4. Structure

In the project folder:

```
├── questions.json
├── search.py
└── test_search.py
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

1. Embed two sentences and print the numbers. What do you see, and what not?
2. Calculate cosine similarity by hand for two tiny vectors, then write the function.
3. Write `semantic_search`.
4. Write `keyword_search` with sets.
5. Print both lists and try 10 queries. Write down what surprises you.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: replace the loop with one numpy matrix multiplication and measure the time.

## 8. Verify

1. `uv run pytest` is green: 50 different questions, cosine similarity is 1 for the same direction and 0 for a right angle, `my page is slow` finds `How do I make a website load faster?`.
2. Run the program with `my page is slow`. Show both lists, and say why keyword search fails here.
3. Find one query where keyword search is better, and show it.
