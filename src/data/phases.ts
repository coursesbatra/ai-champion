/** The six milestones of the roadmap. Each one has two chapters. */
export interface Phase {
  id: string;
  name: string;
  icon: string;
  tagline: string;
  color: string;
  /** "Done" means this. From the milestone checklist of the roadmap. */
  criteria: string;
}

export const phases: Phase[] = [
  {
    id: "python-fastapi",
    name: "Python + FastAPI",
    icon: "🐍",
    tagline: "Python for JavaScript developers, then your first backend",
    color: "#3776ab",
    criteria: "Python exercises complete; the CRUD API runs and validates requests.",
  },
  {
    id: "llm-development",
    name: "LLM development",
    icon: "💬",
    tagline: "Call a model, get answers your code can trust",
    color: "#d97706",
    criteria: "The LLM API works; the Resume Analyzer returns validated structured output.",
  },
  {
    id: "embeddings",
    name: "Embeddings + vector DB",
    icon: "🧭",
    tagline: "Search by meaning, and store it in PostgreSQL",
    color: "#0891b2",
    criteria: "Embeddings generated; PDF chunks and metadata stored and searchable.",
  },
  {
    id: "rag",
    name: "RAG",
    icon: "📚",
    tagline: "Answers from your documents, with citations",
    color: "#16a34a",
    criteria: "Grounded answers with citations; evaluation test set created.",
  },
  {
    id: "agents-mcp",
    name: "Agents + MCP",
    icon: "🤖",
    tagline: "Models that use tools, safely",
    color: "#9333ea",
    criteria: "The agent uses approved tools; a basic MCP server is connected and tested.",
  },
  {
    id: "full-stack",
    name: "Full-stack delivery",
    icon: "🚀",
    tagline: "React UI, login, Docker and deployment",
    color: "#e11d48",
    criteria: "React UI integrated; app deployed, documented and demonstrated.",
  },
];

export const findPhase = (id: string) => phases.find((phase) => phase.id === id);
