import type { InterviewQuestion } from "../types/lesson";

export const systemDesignQuestions: InterviewQuestion[] = [
  {
    question: "Design an enterprise document Q&A platform.",
    answer:
      "Start with two paths. Ingestion: upload, parse, chunk, embed, store with tenant and roles. Question: log in, search only allowed chunks, build the prompt, stream an answer with citations. Then add what makes it enterprise: permissions inside the query, an evaluation set, usage tracking and audit logs. Practise drawing both paths from memory.",
  },
  {
    question: "How do you scale ingestion and retrieval as the number of documents grows?",
    answer:
      "Move ingestion out of the request: save the file, put a job in a queue, let workers parse and embed in batches, and show a status in the UI. For retrieval, use an approximate vector index (HNSW), filter by metadata, and give the database read replicas. Measure recall again after each change, because an approximate index can miss results.",
  },
  {
    question: "How do you handle many users, provider rate limits and retries?",
    answer:
      "Limit requests per user, so one person cannot use the whole quota. Retry only temporary errors (429, 5xx, network), with growing waits and a maximum. Put non-urgent work in a queue. When the provider is down, answer with a clear message, or switch to a second model that you have already evaluated.",
  },
  {
    question: "How do you reduce latency and LLM cost? How do you cache safely?",
    answer:
      "Stream, so the first words appear early. Send fewer and better chunks. Use a smaller model for simple steps, if your evaluation says the quality holds. Use the provider's prompt caching for the long fixed part of a prompt. If you cache answers, the tenant and the roles must be part of the cache key, or one user gets an answer made from another user's documents.",
  },
  {
    question: "How do you prevent data leaks between tenants, and prompt injection?",
    answer:
      "Take the tenant from the login, never from the request or the model, and filter in the database. Test it automatically. For injection, assume a document can contain hostile instructions: mark sources as data, give the model only the permissions of the user, and require approval for actions. Prompts reduce the risk, permissions limit the damage.",
  },
];

export const interviewHabit = [
  "Write short answers to five questions from the chapter's topic.",
  "Draw one architecture from memory and explain each part.",
  "Describe one trade-off: cost vs latency, retrieval quality vs speed, or agent autonomy vs safety.",
  "Keep a README with design decisions and limitations of your capstone.",
];
