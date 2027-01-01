export const features = [
  { name: "PDF upload and extraction", concept: "File validation, parsing and ingestion pipeline", chapterId: "chapter-06" },
  { name: "Chunking and embeddings", concept: "Chunking, embedding model and vector storage", chapterId: "chapter-06" },
  { name: "Question answering", concept: "RAG, retrieval and grounded generation", chapterId: "chapter-07" },
  { name: "Source references", concept: "Metadata, citations and traceability", chapterId: "chapter-07" },
  { name: "Better search", concept: "Hybrid search and retrieval evaluation", chapterId: "chapter-08" },
  { name: "Policy assistant", concept: "Tool calling and agent workflow with approval", chapterId: "chapter-09" },
  { name: "MCP server", concept: "The same tools for any AI client", chapterId: "chapter-10" },
  { name: "Chat history", concept: "Conversation persistence and state", chapterId: "chapter-11" },
  { name: "Admin and access control", concept: "RBAC, document permissions and tenant isolation", chapterId: "chapter-11" },
  { name: "Monitoring", concept: "Logs, token usage, latency and evaluation", chapterId: "chapter-12" },
];

export const structure = `knowledge-assistant/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI routes: auth, documents, chat, agents, admin
│   │   ├── core/           # config, database pool, login, rate limit, usage
│   │   ├── services/       # pdf, chunking, embeddings, retrieval, rag, agent, tools
│   │   └── main.py
│   ├── db/schema.sql
│   ├── evals/              # test questions and the retrieval evaluation
│   ├── scripts/            # command line tools for every chapter
│   ├── tests/
│   ├── mcp_server.py
│   └── Dockerfile
├── frontend/
│   ├── app/                # page, login session, proxy to FastAPI
│   ├── components/         # Login, Chat, Documents
│   ├── hooks/useChat.ts
│   ├── lib/                # API client, event stream reader
│   └── Dockerfile
├── .github/workflows/ci.yml
├── docker-compose.yml
└── README.md`;

export const endpoints = [
  { method: "POST", path: "/api/login", purpose: "Get a token", who: "Everyone" },
  { method: "GET", path: "/api/me", purpose: "Who am I?", who: "Logged in" },
  { method: "GET", path: "/api/documents", purpose: "List the documents I can read", who: "Logged in" },
  { method: "POST", path: "/api/documents/upload", purpose: "Upload and ingest a PDF", who: "Admin" },
  { method: "DELETE", path: "/api/documents/{id}", purpose: "Delete a document", who: "Admin" },
  { method: "POST", path: "/api/chat", purpose: "Ask a question (streams the answer)", who: "Logged in" },
  { method: "GET", path: "/api/chats", purpose: "List my chats", who: "Logged in" },
  { method: "GET", path: "/api/chats/{id}", purpose: "Open one of my chats", who: "Owner" },
  { method: "POST", path: "/api/agents/execute", purpose: "Start an agent workflow", who: "Logged in" },
  { method: "POST", path: "/api/agents/{id}/approval", purpose: "Approve or reject an action", who: "Owner" },
  { method: "GET", path: "/api/admin/usage", purpose: "Calls, tokens and speed", who: "Admin" },
];

export const qualityChecklist = [
  "Login and role-based access",
  "Document permissions checked inside the SQL query",
  "Tenant isolation, with an automated test that proves it",
  "File type and size validation",
  "Prompt-injection mitigation: sources are data, actions need approval",
  "Retrieval evaluation with a test set",
  "Usage and cost tracking per user",
  "Logs without questions, answers or document text",
  "Automated tests that run on every push",
];
