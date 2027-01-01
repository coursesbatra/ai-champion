---
name: deploy-knowledge-assistant
description: "Builds the chapter 12 project on the knowledge-assistant capstone: Docker images, Compose, secrets, GitHub Actions and a portfolio README. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Deploy the Knowledge Assistant

**Goal:** Deploy the Knowledge Assistant: database, API and frontend in containers, secrets outside the code, tests in CI, usage and logs visible, and a README that explains your decisions.

This is the "What you will build" project of chapter 12 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

This project continues the folder `knowledge-assistant` from chapter 11. Before anything else, look for the files of the
chapters before. If something is missing, stop, name it, and say that the skill of that chapter builds it.

## 1. Ask first

The mode can come with the command: `/deploy-knowledge-assistant demo` or `/deploy-knowledge-assistant practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now (`knowledge-assistant`) |
| Is Docker running, and may I build and start this project's containers? | no, only write and check the files |

## 2. Stack

- Python 3.13 with uv only: `uv add`, `uv run`. Never pip or a manual virtual environment.
- No new packages. Docker with Compose, and GitHub Actions.
- Everything from the chapters before. No other new packages without asking.
- `pytest` for tests (development).

## 3. Specification

- `backend/Dockerfile`: Python 3.13 slim with uv. Packages come from the lock file, before the code, so the layer stays cached. The embedding model is downloaded during the build. The app runs as a normal user.
- `frontend/Dockerfile`: two stages with Node 24. Add `output: "standalone"` to `next.config.ts` and keep all other lines. Runs as the user `node`.
- `docker-compose.yml`: `db` (pgvector, volume, health check), `backend` (waits until the database is healthy, has its own health check), `frontend` (waits for the backend). Only the frontend has a port.
- Secrets come from `.env`: `POSTGRES_PASSWORD`, `JWT_SECRET`, `ANTHROPIC_API_KEY`. Compose stops with a clear message if one is missing. `.env.example` has only the names.
- `.github/workflows/ci.yml`: a real PostgreSQL with pgvector, set-up, sample PDFs, all tests and the retrieval evaluation, and a build of the frontend. No model key is needed.
- `README.md`: the result first, a diagram, decisions, the evaluation table, how to run it, honest limitations.

## 4. Structure

Files of this chapter only:

```
├── docker-compose.yml
├── .env.example
├── .github/workflows/ci.yml
├── README.md
├── backend/              # Dockerfile, .dockerignore
└── frontend/             # Dockerfile, .dockerignore, next.config.ts
```

Also check `.gitignore`: `.env`, `.venv`, `__pycache__`, `samples`, `node_modules`.

## 5. Rules

- Files that already exist belong to the learner. Read them first, and ask before you change or replace one.
- Type hints everywhere, small functions with one job, comments only for the "why".
- Ask before you build images or start containers, and name the ports. Never run `docker system prune`, `docker compose down -v`, or anything that removes other containers or volumes.
- The user fills in `.env`. Never print the values.
- Never create a repository, push or deploy without asking. Hosting can cost money: say so first.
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

1. Write a simple Dockerfile for the backend. Measure size and build time.
2. Improve the order of the layers. Change one line of code and build again.
3. Pack the frontend with two stages.
4. Write the Compose file. What goes wrong without health checks?
5. Write the workflow, and break a test on purpose.
6. Write the README, then practise a three-minute demo with the coach as interviewer.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: deploy automatically after a green build.

## 8. Verify

1. `docker compose config --quiet` has no errors, and a missing secret gives a clear message.
2. After a yes: `docker compose up --build -d`, then `docker compose ps` shows three healthy services. Run `docker compose exec backend python -m scripts.setup_db` and log in at http://localhost:3000.
3. `docker compose exec backend id` is not root. No `.env` file is inside an image.
4. Restart everything: the uploaded document is still there.
5. Run the steps of the workflow locally. Say clearly that only a push proves the workflow itself.
