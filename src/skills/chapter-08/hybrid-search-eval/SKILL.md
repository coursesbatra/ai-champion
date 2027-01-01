---
name: hybrid-search-eval
description: "Builds the chapter 8 project on the knowledge-assistant capstone: an evaluation set, hybrid search in PostgreSQL, hit rate and MRR, and an LLM judge. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Hybrid Search and Evaluation

**Goal:** Your assistant understands "my notebook was stolen", but what about `extension 4357`? Create an evaluation set, measure vector search, add hybrid search, and compare before and after.

This is the "What you will build" project of chapter 8 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

This project continues the folder `knowledge-assistant` from chapter 7. Before anything else, look for the files of the
chapters before. If something is missing, stop, name it, and say that the skill of that chapter builds it.

## 1. Ask first

The mode can come with the command: `/hybrid-search-eval demo` or `/hybrid-search-eval practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now (`knowledge-assistant`) |
| May I call the real model? It needs credentials and costs a little money. | no, only tests with a fake model |
| Is PostgreSQL with pgvector running, and is `DATABASE_URL` in `backend/.env`? | the container `knowledge-db` from the chapter 6 set-up, port 5432 |

## 2. Stack

- Python 3.13 with uv only: `uv add`, `uv run`. Never pip or a manual virtual environment.
- No new packages: PostgreSQL has full-text search built in
- Everything from the chapters before. No other new packages without asking.
- `pytest` for tests (development).

## 3. Specification

- `evals/questions.json`: at least 7 questions with the right `title` and `page`. Mix normal language (`My notebook was stolen, what now?`) with exact terms (`VPN-809`, `extension 4357`).
- `hybrid.py`: `keyword_search` uses the `search` column, with the **same** permission filter as `vector_search`. A chunk may match some of the words, not all.
- `hybrid_search(question, user, top_k=5)` runs both searches and merges them by rank: reciprocal rank fusion with k = 60.
- `evals/run_eval.py`: hit rate (is the right page in the top 3?) and MRR (how high is it?) for both searches, and a list of the missed questions.
- `evals/faithfulness.py`: a second model call as judge, with structured output: `unsupported_claims` and `verdict`. One true and one partly invented answer as examples.

## 4. Structure

Files of this chapter only:

```
└── backend/
    ├── app/services/hybrid.py
    ├── evals/            # questions.json, run_eval.py, faithfulness.py
    └── tests/test_hybrid.py
```

Also check `.gitignore`: `.env`, `.venv`, `__pycache__`, `samples`, `node_modules`.

## 5. Rules

- Files that already exist belong to the learner. Read them first, and ask before you change or replace one.
- Type hints everywhere, small functions with one job, comments only for the "why".
- The `anthropic` SDK finds the credentials itself (`ant auth login` or `ANTHROPIC_API_KEY`). The user sets them, never in the chat and never in the code.
- Do not send `temperature`, `top_p` or `top_k`: this model rejects them. Use `max_tokens=16000`.
- Check `stop_reason` before you use an answer, and turn the SDK's typed errors into a friendly message.
- Tests never call the real model. They replace the call with a fake one.
- Use the database from `DATABASE_URL` in `.env`. Never start, stop or remove a container, and never drop a table, without asking.
- SQL values always go in as parameters. Never build SQL from user input.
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

1. Write the questions first, before you change any search code. Why?
2. Calculate hit rate and MRR by hand for three questions, then write the code.
3. Measure vector search. Which question does it miss?
4. Write the keyword search, with the permission filter.
5. Merge both lists by rank. Why not just add the scores?
6. Measure again, and write the table into the README.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: add a reranker and measure again.

## 8. Verify

1. In `backend`: `uv run python -m pytest` is green. Asha never gets the salary bands from either search.
2. `uv run python -m evals.run_eval` shows both methods. With the sample documents and the 7 lesson questions, the lesson measured 86% and MRR 0.86 for vector search, 100% and 1.00 for hybrid. Report your own numbers, also if they differ.
3. Real call (only after a yes, with `uv run --env-file .env`): the judge finds the invented facts in the second example.
