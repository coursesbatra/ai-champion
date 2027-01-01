import type { Lesson } from "../types/lesson";
import { uv } from "./common";
import { capstoneFile as file } from "./knowledgeAssistant";

const lesson: Lesson = {
  subtitle: "the capstone starts: PDFs become searchable rows",
  whatIs: {
    summary:
      "In the last chapter the vectors lived in memory. Now they move into PostgreSQL, next to the text, the page number and the permissions. This is the first part of your capstone, the Enterprise AI Knowledge Assistant.",
    terms: [
      { term: "pgvector", meaning: "An extension that adds a `vector` type and similarity search to PostgreSQL." },
      { term: "chunk", meaning: "A small part of a document. You search chunks, not whole files." },
      { term: "overlap", meaning: "The end of one chunk is repeated at the start of the next." },
      { term: "metadata", meaning: "Data about a chunk: title, page, company, who may read it." },
      { term: "HNSW index", meaning: "A shortcut map that finds close vectors without comparing them all." },
      { term: "tenant", meaning: "One customer company in your system." },
    ],
    problemStatement:
      "Build an ingestion pipeline: read a PDF, cut it into chunks, create embeddings, and save text, metadata, permissions and vectors in PostgreSQL. All rows are saved, or none.",
    goals: ["Run PostgreSQL with pgvector in Docker", "Design tables with permissions from the first day", "Cut text into chunks without breaking sentences", "Save everything in one transaction", "Structure a real backend: core, services, scripts"],
  },
  prerequisites: [
    uv,
    { name: "Chapter 5", why: "Embeddings and similarity." },
    { name: "Docker Desktop, running", why: "Runs the database. You install nothing else.", check: "docker --version", link: "https://docs.docker.com/get-started/get-docker/" },
    { name: "Basic SQL", why: "SELECT, INSERT and JOIN are enough.", link: "https://www.postgresql.org/docs/current/tutorial.html" },
  ],
  setup: {
    dependencies: [
      { name: "psycopg, pgvector", why: "The PostgreSQL driver with a connection pool, and the vector type for Python." },
      { name: "pypdf, fastembed", why: "Read PDFs and create embeddings." },
      { name: "pydantic-settings", why: "Reads `.env` and checks it at start-up." },
      { name: "pwdlib", why: "Stores passwords as Argon2 hashes." },
      { name: "pytest, httpx, fpdf2", why: "Tests, and a tool that creates sample PDFs." },
    ],
    commands: [
      { label: "Create the capstone. You keep this folder until chapter 12.", command: "mkdir knowledge-assistant\ncd knowledge-assistant\ngit init\nuv init --bare --python 3.13 backend\ncd backend" },
      { label: "Add the packages", command: 'uv add "psycopg[binary,pool]" pgvector pypdf fastembed pydantic-settings "pwdlib[argon2]"\nuv add --dev pytest httpx fpdf2' },
      { label: "Start the database", command: "docker run -d --name knowledge-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=knowledge -p 127.0.0.1:5432:5432 -v knowledge-data:/var/lib/postgresql/data pgvector/pgvector:pg17" },
      { label: "Create a secret for `.env` (next step)", command: 'uv run python -c "import secrets; print(secrets.token_hex(32))"' },
    ],
    note: "Create a `.gitignore` with `.env`, `.venv`, `__pycache__`, `samples` and `node_modules` before your first commit. Is port 5432 in use? Write `-p 127.0.0.1:5433:5432` and use 5433 in `.env`.",
  },
  concepts: [
    { title: "Why chunks?", text: "One vector for a 40-page handbook is an average of everything, so it matches nothing well. Small chunks have one clear topic. Too small, and the context is lost. Too big, and the meaning gets blurry. Start with 100 to 300 words, then measure." },
    { title: "Fixed size or semantic?", text: "Fixed-size chunking cuts after N words: simple, but it can cut a sentence in half. Semantic chunking looks for a change of topic: better borders, more work. We take the middle way: whole sentences up to a maximum, plus an overlap." },
    {
      title: "One database for everything",
      text: "A special vector database is fast at huge scale. But with PostgreSQL, documents, users, permissions and vectors are in one place. You get joins, transactions and one backup. Start here. Move when you measure a real limit.",
      code: {
        file: "search.sql",
        language: "sql",
        code: `-- <=> is the cosine DISTANCE: 0 = the same. So similarity = 1 - distance.
SELECT content, 1 - (embedding <=> $1) AS score
FROM chunks
ORDER BY embedding <=> $1
LIMIT 5;`,
      },
    },
    { title: "What an index gives you, and takes", text: "Without an index, PostgreSQL compares the query with every row. HNSW jumps through a network of neighbours and compares only a few. It is much faster, but approximate: sometimes it misses a good result. It also needs memory and makes inserts slower." },
    { title: "Permissions are data too", text: "Each document has a `tenant_id` and `allowed_roles`. If you add this later, you must touch every query. If it is there from the start, every search can use it." },
  ],
  build: [
    { title: "Create the folders", description: "Python needs an empty `__init__.py` in each package folder.", command: "mkdir -p app/core app/services app/api db scripts evals tests\ntouch app/__init__.py app/core/__init__.py app/services/__init__.py app/api/__init__.py", tip: "These are commands for Git Bash, macOS and Linux. On Windows PowerShell, create the folders and empty files in VS Code." },
    { title: "Settings", description: "Copy `.env.example` to `.env` and paste your secret. The app stops at once if a setting is missing. That is better than a strange error later.", files: [file("backend/.env.example"), file("backend/app/core/config.py")] },
    { title: "The tables", description: "Chats, action items and usage come later, but the whole design is here. Read the comments.", files: [file("backend/db/schema.sql")] },
    { title: "Database pool and user", description: "A pool keeps connections open, because opening one for each request is slow. `User` travels through the whole app: every search needs to know who is asking.", files: [file("backend/app/core/db.py"), file("backend/app/core/user.py")] },
    { title: "Create the tables and demo users", description: "Two companies and three users. You need them to prove that nobody sees too much.", files: [file("backend/scripts/setup_db.py")], command: "uv run python -m scripts.setup_db", expect: "Database is ready" },
    { title: "Read a PDF and cut it into chunks", description: "Small functions that know nothing about the database. That makes them easy to test.", files: [file("backend/app/services/pdf.py"), file("backend/app/services/chunking.py"), file("backend/tests/test_chunking.py")] },
    { title: "Embed and save", description: "The slow work happens first. Then all rows are written in one transaction.", files: [file("backend/app/services/embeddings.py"), file("backend/app/services/ingest.py")] },
    { title: "Ingest two documents", description: "Create the sample PDFs. The handbook is for everybody, the salary bands only for HR.", files: [file("backend/scripts/make_sample_pdfs.py"), file("backend/scripts/ingest.py")], command: 'uv run python -m scripts.make_sample_pdfs\nuv run python -m scripts.ingest "samples/Employee Handbook.pdf" --roles employee\nuv run python -m scripts.ingest "samples/HR Salary Bands.pdf" --roles hr', expect: "Saved Employee Handbook as 55c480d9-...\n  page 1: Annual leave. Every full-time employee receives 24 days of p...\n  page 2: Remote work. Employees can work from home up to three days p...\n  page 3: IT security. Passwords must have at least 14 characters. Rep..." },
    { title: "Look at your data", description: "Always look at the chunks with your own eyes. Most bad RAG answers start with bad text from a PDF.", command: 'docker exec knowledge-db psql -U postgres -d knowledge -c "SELECT d.title, d.allowed_roles, c.page, left(c.content, 50) FROM chunks c JOIN documents d ON d.id = c.document_id"\nuv run python -m pytest tests/test_chunking.py' },
  ],
  flow: {
    intro: "From a file to searchable rows.",
    nodes: [
      { id: "pdf", label: "PDF", icon: "📄" },
      { id: "read", label: "read_pages", icon: "👓" },
      { id: "chunk", label: "chunk_text", icon: "✂️" },
      { id: "embed", label: "Embedding model", icon: "🧭" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Ingest",
        steps: [
          { from: "pdf", to: "read", label: "Extract the text, page by page" },
          { from: "read", to: "chunk", label: "Whole sentences, at most 150 words" },
          { from: "chunk", to: "embed", label: "A list of chunks" },
          { from: "embed", to: "db", label: "BEGIN: one document row, many chunk rows, COMMIT" },
        ],
      },
      { name: "Scanned PDF", steps: [{ from: "pdf", to: "read", label: "The pages are only images" }, { from: "read", to: "pdf", label: "InvalidPdf: no text found. Nothing is saved." }] },
    ],
  },
  interview: [
    { question: "What is a vector index?", answer: "A structure that finds close vectors without comparing all of them. HNSW builds a network of neighbours, IVFFlat groups vectors into lists. Both are approximate: you trade a little recall for a lot of speed." },
    { question: "Fixed-size vs semantic chunking?", answer: "Fixed-size is simple and predictable but can split an idea. Semantic chunking cuts where the topic changes, which costs more and is harder to debug. Structure such as headings and paragraphs is often the best border. Decide with an evaluation, not with a feeling." },
    { question: "What is metadata filtering?", answer: "You limit the search to rows with certain properties: company, role, language, date. It improves relevance, and it is how you enforce permissions. Note: with an approximate index, a strict filter can leave fewer than K results. pgvector has iterative scans for that." },
    { question: "Relational database vs vector database?", answer: "A relational database is strong at exact queries, joins and transactions. A vector database is built for similarity search at large scale. With pgvector one system does both, which is simpler up to millions of vectors. Move only when measurements show that you need to." },
  ],
};

export default lesson;
