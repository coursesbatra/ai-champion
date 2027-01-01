# Enterprise AI Knowledge Assistant

Employees ask questions about company documents and get answers with sources,
only from documents they may read.

[Live demo](https://...) · [2-minute video](https://...)

![Chat with citations](docs/chat.png)

## Try it
Demo login: ... (test data only)

## Architecture
(Your diagram: browser → Next.js → FastAPI → PostgreSQL + pgvector → LLM)

## Design decisions
| Decision | Why | What I gave up |
|---|---|---|
| PostgreSQL + pgvector, no extra vector database | One system, joins and transactions | Top speed at very large scale |
| Permissions inside the SQL query | A forbidden chunk never reaches the model | Strict filters need tuning with an approximate index |
| Approval for every action | The model can be wrong or tricked | One more click |

## Retrieval quality
| Date | Change | Hit rate | MRR |
|---|---|---|---|
| ... | Vector search only | ... | ... |
| ... | Hybrid search | ... | ... |

## Run it locally
cp .env.example .env, fill in the values, then: docker compose up --build

## Known limitations
- Scanned PDFs need OCR.
- Follow-up questions are not rewritten before the search.
- Rate limits and paused agent runs are kept in memory of one server.
