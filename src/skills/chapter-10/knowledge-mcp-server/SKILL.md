---
name: knowledge-mcp-server
description: "Builds the chapter 10 project on the knowledge-assistant capstone: an MCP server with two tools, a resource and a prompt, and a small client. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# Company Knowledge MCP Server

**Goal:** Build an MCP server for the company knowledge: one tool to search, one to read a document, a resource with all titles, and a prompt. Then connect to it with your own client, and with a real AI app.

This is the "What you will build" project of chapter 10 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

This project continues the folder `knowledge-assistant` from chapter 9. Before anything else, look for the files of the
chapters before. If something is missing, stop, name it, and say that the skill of that chapter builds it.

## 1. Ask first

The mode can come with the command: `/knowledge-mcp-server demo` or `/knowledge-mcp-server practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now (`knowledge-assistant`) |
| Is PostgreSQL with pgvector running, and is `DATABASE_URL` in `backend/.env`? | the container `knowledge-db` from the chapter 6 set-up, port 5432 |

## 2. Stack

- Python 3.13 with uv only: `uv add`, `uv run`. Never pip or a manual virtual environment.
- New: `mcp` version 2 or newer: `from mcp.server import MCPServer` and `from mcp import Client, StdioServerParameters`. Do not use the old `FastMCP` class of version 1.
- Everything from the chapters before. No other new packages without asking.
- `pytest` for tests (development).

## 3. Specification

- `mcp_server.py` runs over stdio. It is a thin layer: the work happens in `app/services/tools.py`.
- Tools: `search_knowledge_base(query)` and `get_document(title)`. Everything is read-only. There is no tool that creates something.
- Resource `company://documents`: the titles that this user may read. Prompt `explain_policy(topic)`.
- The user comes from the environment variable `MCP_USER_EMAIL`, set by the person who starts the server. It is never an argument of a tool. An unknown user is an error.
- The server opens the connection pool in its lifespan.
- `scripts/mcp_client.py`: starts the server as Asha, lists the tools, searches `home office budget`, and reads the resource. No LLM is needed.

## 4. Structure

Files of this chapter only:

```
└── backend/
    ├── mcp_server.py
    ├── scripts/mcp_client.py
    └── tests/test_mcp.py
```

Also check `.gitignore`: `.env`, `.venv`, `__pycache__`, `samples`, `node_modules`.

## 5. Rules

- Files that already exist belong to the learner. Read them first, and ask before you change or replace one.
- Type hints everywhere, small functions with one job, comments only for the "why".
- Use the database from `DATABASE_URL` in `.env`. Never start, stop or remove a container, and never drop a table, without asking.
- SQL values always go in as parameters. Never build SQL from user input.
- Never `print()` in the server: standard output carries the protocol. Use `logging`.
- Show how to connect an AI app at the end, but change its settings only after a yes.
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

1. Explain host, client and server with an example from the browser.
2. Write one tool and call it from a test.
3. Look at the schema that the type hints create, then improve the docstring.
4. Add the resource and the prompt. Who decides when each one is used?
5. Write the client.
6. Discuss: what changes if this server is reachable over HTTP?

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: run the server over HTTP, and list what it needs before anybody else may connect.

## 8. Verify

1. In `backend`: `uv run python -m pytest` is green. The tests connect in the same process with `Client(server)`.
2. `uv run python -m scripts.mcp_client` lists two tools, finds the 400 euros in the handbook, and does **not** list `HR Salary Bands`.
3. With Hana's email, the salary bands are in the list.
