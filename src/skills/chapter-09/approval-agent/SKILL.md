---
name: approval-agent
description: "Builds the chapter 9 project on the knowledge-assistant capstone: a LangGraph agent with three tools that waits for a human yes before it changes data. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Company Assistant Agent with Approval

**Goal:** Give the assistant three tools: search documents, read a whole policy, and create an action item. The first two only read. The third one changes data, so it must wait for a human "yes".

This is the "What you will build" project of chapter 9 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

This project continues the folder `knowledge-assistant` from chapter 8. Before anything else, look for the files of the
chapters before. If something is missing, stop, name it, and say that the skill of that chapter builds it.

## 1. Ask first

The mode can come with the command: `/approval-agent demo` or `/approval-agent practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now (`knowledge-assistant`) |
| May I call the real model? It needs credentials and costs a little money. | no, only tests with a fake model |
| Is PostgreSQL with pgvector running, and is `DATABASE_URL` in `backend/.env`? | the container `knowledge-db` from the chapter 6 set-up, port 5432 |

## 2. Stack

- Python 3.13 with uv only: `uv add`, `uv run`. Never pip or a manual virtual environment.
- New: `langgraph`. Call the model with the `anthropic` SDK inside the nodes.
- Everything from the chapters before. No other new packages without asking.
- `pytest` for tests (development).

## 3. Specification

- Three tools with `strict: true`: `search_documents(query)` uses the hybrid search, `get_policy(title)` reads a whole document, `create_action_item(title)` adds a to-do for the user.
- The user comes from our code, never from the model. All tools respect the user's permissions.
- `NEEDS_APPROVAL = {"create_action_item"}` is a list in the code, not a sentence in the prompt.
- Graph: `model` goes to the end, to `tools`, or to `approval`. `approval` goes to `tools`, and `tools` goes back to `model`. Pause with `interrupt()`, continue with `Command(resume=...)`, state in `InMemorySaver`.
- After a no, the tool result says that the user rejected the action. One yes counts for one round only.
- At most 20 steps. A tool that fails gives an error result and does not stop the agent. All results of one round go back in one user message.
- `start(message, user, thread_id)` and `resume(approved, user, thread_id)` return `done` or `needs_approval`. Nothing waiting: `LookupError`. The thread id contains the user id, so nobody can approve for somebody else.
- `scripts/agent_chat.py`: a chat in the terminal that asks `Allow it? (y/n)`.

## 4. Structure

Files of this chapter only:

```
└── backend/
    ├── app/services/     # tools.py, agent.py
    ├── scripts/agent_chat.py
    └── tests/test_agent.py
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
- The tests open the connection pool with their own fixture. The FastAPI app comes in chapter 11.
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

1. Decide: which of the three tools is dangerous, and why?
2. Write the tools as normal functions and test them without a model.
3. Draw the graph on paper, then build it with `model` and `tools` only.
4. Add `approval` with `interrupt()`.
5. Write the test that proves: no yes, no change.
6. Name one task where an agent is the wrong choice.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: add the tool `list_action_items`. Does it need approval?.

## 8. Verify

1. In `backend`: `uv run python -m pytest` is green with a scripted fake model. After a yes there is one new row in `action_items`, after a no there is none, and nothing is saved before the answer.
2. A second `resume` for the same thread raises `LookupError`.
3. Real call (only after a yes, with `uv run --env-file .env`): ask about a rule, then `Remind me to book my leave`. Answer once with y and once with n.
