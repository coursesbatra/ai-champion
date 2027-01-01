---
name: knowledge-assistant-app
description: "Builds the chapter 11 project on the knowledge-assistant capstone: FastAPI routes and a Next.js app with login, streaming chat, citations and a documents page. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Enterprise Knowledge Assistant (full stack)

**Goal:** Build the complete product: login, chat with streaming and citations, chat history, and an admin page to upload and delete documents. Every rule is checked in the backend, and tests prove it.

This is the "What you will build" project of chapter 11 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

This project continues the folder `knowledge-assistant` from chapter 10. Before anything else, look for the files of the
chapters before. If something is missing, stop, name it, and say that the skill of that chapter builds it.

## 1. Ask first

The mode can come with the command: `/knowledge-assistant-app demo` or `/knowledge-assistant-app practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now (`knowledge-assistant`) |
| May I call the real model? It needs credentials and costs a little money. | no, only tests with a fake model |
| Is PostgreSQL with pgvector running, and is `DATABASE_URL` in `backend/.env`? | the container `knowledge-db` from the chapter 6 set-up, port 5432 |

## 2. Stack

- Python 3.13 with uv only: `uv add`, `uv run`. Never pip or a manual virtual environment.
- New in `backend`: `fastapi`, `uvicorn[standard]`, `python-multipart`, `pyjwt`
- New in `frontend`: Next.js with TypeScript and Tailwind, from `npx create-next-app@latest frontend --ts --tailwind --app --no-src-dir --eslint --import-alias "@/*" --use-npm --disable-git --yes`
- Everything from the chapters before. No other new packages without asking.
- `pytest` for tests (development).

## 3. Specification

**Backend**
- `POST /api/login` returns a JWT for 8 hours. An unknown email and a wrong password give the same answer and take the same time. `GET /api/me`. Roles are read from the database on every request.
- `POST /api/chat` streams Server-Sent Events: `sources`, then many `text`, then `done` with the chat id, or `error`. It uses the hybrid search and the last 10 messages.
- `GET /api/chats` and `GET /api/chats/{id}`: only the user's own chats, otherwise 404.
- `GET /api/documents` for everybody. `POST /api/documents/upload` (PDF, at most 10 MB) and `DELETE /api/documents/{id}` only for admins of the same company.
- `POST /api/agents/execute` and `POST /api/agents/{thread_id}/approval` for the agent, `GET /api/admin/usage`, `GET /health`.
- At most 20 model requests per user and minute: 429. The log has path, status and time, never the question.

**Frontend**
- The browser talks only to Next.js. `app/session/route.ts` saves the token in a cookie with `httpOnly`, `SameSite=Strict` and `Secure`. `app/api/[...path]/route.ts` adds the token, and passes the stream on.
- `lib/sse.ts` reads the events. A packet can end in the middle of an event, so the rest stays in a buffer.
- Login page, chat with history list, Stop button and citations that open the original text, and a documents page where only admins see upload and delete.

## 4. Structure

Files of this chapter only:

```
├── backend/
│   ├── app/core/         # auth.py, limits.py
│   ├── app/api/          # auth.py, chat.py, documents.py, agents.py, admin.py
│   ├── app/main.py
│   └── tests/            # conftest.py, test_security.py
└── frontend/
    ├── app/              # page.tsx, session/route.ts, api/[...path]/route.ts
    ├── components/       # Login.tsx, Chat.tsx, Documents.tsx
    ├── hooks/useChat.ts
    └── lib/              # api.ts, backend.ts, sse.ts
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
- Keep the lines that `create-next-app` wrote into `next.config.ts`: Tailwind needs them.
- `NEXT_PUBLIC_` is only for values that everybody may see.
- The buttons in the UI are comfort. Every rule is checked in the backend.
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

1. Write the login and the type `CurrentUser`. What happens if you forget it on a route?
2. Write the security tests, then the documents and chat routes.
3. Look at the stream with `curl -N`.
4. Write the two route handlers in Next.js. Why not save the token in localStorage?
5. Write `readEvents`, and test it with packets that are cut in bad places.
6. Write `useChat`, then the components. This is your daily work: make it beautiful.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: build the UI for the agent, with Approve and Reject buttons.

## 8. Verify

1. In `backend`: `uv run python -m pytest` is green with a fake model: login is required, Asha never gets the salary bands, Gus sees nothing of Acme, only admins upload, chats are private.
2. In `frontend`: `npm run build` and `npm run lint` have no errors.
3. In the browser: a wrong password, login, a question with citations, Stop, reload and open the old chat, upload as Hana, log out. Without a yes for real calls, run the app with a fake model and say so.
4. Browser JavaScript cannot read the token: `document.cookie` does not show it.
