---
name: pdf-ingestion
description: "Builds the chapter 6 project, the start of the knowledge-assistant capstone: PDFs become chunks with permissions and vectors in PostgreSQL with pgvector. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# PDF Ingestion Pipeline

**Goal:** Build an ingestion pipeline: read a PDF, cut it into chunks, create embeddings, and save text, metadata, permissions and vectors in PostgreSQL. All rows are saved, or none.

This is the "What you will build" project of chapter 6 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

## 1. Ask first

The mode can come with the command: `/pdf-ingestion demo` or `/pdf-ingestion practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now (`knowledge-assistant`) |
| Is PostgreSQL with pgvector running, and is `DATABASE_URL` in `backend/.env`? | the container `knowledge-db` from the chapter 6 set-up, port 5432 |

## 2. Stack

- Python 3.13 with uv only: `uv add`, `uv run`. Never pip or a manual virtual environment.
- `psycopg[binary,pool]`, `pgvector`, `pypdf`, `fastembed`, `pydantic-settings`, `pwdlib[argon2]`
- `httpx`, `fpdf2` (development)
- PostgreSQL with pgvector. `uv init --bare --python 3.13 backend` creates the Python project inside this folder.
- `pytest` for tests (development).

## 3. Specification

- `app/core/config.py`: `database_url`, `jwt_secret`, `llm_model` (default `claude-opus-5-6`), `requests_per_minute` (20) from `.env`. A missing value stops the app at once.
- `db/schema.sql`, can run twice: `users`, `documents` (`tenant_id`, `title`, `allowed_roles text[]`), `chunks` (`page`, `content`, `embedding vector(384)`, generated `search tsvector`, both with an index), `chats`, `messages`, `action_items`, `llm_usage`. Later chapters use the last four.
- `app/core/db.py`: a connection pool with dictionary rows and the vector type. `app/core/user.py`: `User(id, email, tenant_id, roles)`, `is_admin`, `find_user`.
- `scripts/setup_db.py`: creates the tables and three demo users: `asha@acme.test` (employee), `hana@acme.test` (employee, hr, admin), `gus@globex.test` (another company). Passwords are Argon2 hashes.
- `read_pages(data)`: one text per page. A broken PDF or one without text raises `InvalidPdf`.
- `chunk_text(text, max_words=150, overlap=30)`: packs whole sentences and repeats the last ones in the next chunk.
- `ingest_pdf(data, title, tenant_id, allowed_roles)`: read, cut, embed, then save everything in **one** transaction. The slow embedding happens before the transaction.
- `scripts/make_sample_pdfs.py`: `Employee Handbook` with 3 pages (24 days of leave; home office up to 3 days a week and 400 euros; extension 4357 and error VPN-809), and `HR Salary Bands` (level 3: 70000 to 90000 euros, level 4: 90000 to 115000).
- `scripts/ingest.py <file> --roles employee [--tenant acme]` saves one PDF and prints its chunks.

## 4. Structure

In the project folder:

```
└── backend/
    ├── .env.example
    ├── app/core/         # config.py, db.py, user.py
    ├── app/services/     # pdf.py, chunking.py, embeddings.py, ingest.py
    ├── db/schema.sql
    ├── scripts/          # setup_db.py, make_sample_pdfs.py, ingest.py
    └── tests/test_chunking.py
```

Also create `.gitignore`: `.env`, `.venv`, `__pycache__`, `samples`, `node_modules`.

## 5. Rules

- Files that already exist belong to the learner. Read them first, and ask before you change or replace one.
- Type hints everywhere, small functions with one job, comments only for the "why".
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

1. Write the settings and create `.env`. Why should an app stop when a setting is missing?
2. Design the tables. Ask: who may read a document, and where do we save that?
3. Write `chunk_text` with its tests. It needs no database.
4. Read a PDF page by page.
5. Save one document in one transaction. What happens if it fails in the middle?
6. Ingest both PDFs, and read the chunks with your own eyes.

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: skip a file that was already ingested, with a SHA-256 hash.

## 8. Verify

1. In `backend`: `uv run python -m pytest` is green. Short text is one chunk, chunks overlap, no chunk is above the limit.
2. `uv run python -m scripts.setup_db` works twice in a row.
3. Ingest the handbook with `--roles employee` and the salary bands with `--roles hr`. Show the saved chunks with title, roles and page.
4. Make one insert fail on purpose in a test: no row of that document stays in the database.
