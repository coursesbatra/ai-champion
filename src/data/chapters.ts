export interface Chapter {
  /** Also the file name in src/content/ and the key of the saved progress. */
  id: string;
  number: number;
  phaseId: string;
  title: string;
  description: string;
  deliverable: string;
}

const list: Omit<Chapter, "id" | "number">[] = [
  {
    phaseId: "python-fastapi",
    title: "Python for JavaScript developers",
    description: "12 exercises and a salary report program.",
    deliverable: "Python fundamentals repository",
  },
  {
    phaseId: "python-fastapi",
    title: "Python backend with FastAPI",
    description: "An Employee Management API with validation and tests.",
    deliverable: "Working FastAPI CRUD backend",
  },
  {
    phaseId: "llm-development",
    title: "LLM fundamentals and API integration",
    description: "A chatbot API with history, model choice and token usage.",
    deliverable: "Working AI chatbot API",
  },
  {
    phaseId: "llm-development",
    title: "Prompts, structured output and tools",
    description: "An AI Resume Analyzer that returns validated data.",
    deliverable: "AI Resume Analyzer MVP",
  },
  {
    phaseId: "embeddings",
    title: "Embeddings and semantic search",
    description: "Search 50 technical questions by meaning.",
    deliverable: "Semantic search prototype",
  },
  {
    phaseId: "embeddings",
    title: "Vector database and document ingestion",
    description: "PDF → chunks → vectors → PostgreSQL. The capstone starts here.",
    deliverable: "Document ingestion and storage pipeline",
  },
  {
    phaseId: "rag",
    title: "RAG architecture",
    description: "Ask your documents a question, get an answer with sources.",
    deliverable: "RAG backend with source citations",
  },
  {
    phaseId: "rag",
    title: "Advanced RAG and evaluation",
    description: "Hybrid search, measured before and after.",
    deliverable: "Evaluated RAG application",
  },
  {
    phaseId: "agents-mcp",
    title: "AI agents and tool calling",
    description: "A LangGraph agent that asks before it changes anything.",
    deliverable: "Tool-using AI assistant",
  },
  {
    phaseId: "agents-mcp",
    title: "MCP and agentic workflows",
    description: "Share your tools with any AI client.",
    deliverable: "Working MCP server and client",
  },
  {
    phaseId: "full-stack",
    title: "React + AI full-stack integration",
    description: "Login, streaming chat, citations, uploads and permissions.",
    deliverable: "Complete full-stack AI application",
  },
  {
    phaseId: "full-stack",
    title: "Deployment, monitoring and interviews",
    description: "Docker, CI, usage tracking and a strong README.",
    deliverable: "Deployed, portfolio-ready capstone",
  },
];

export const chapters: Chapter[] = list.map((chapter, index) => ({
  ...chapter,
  number: index + 1,
  id: `chapter-${String(index + 1).padStart(2, "0")}`,
}));

export const findChapter = (id: string) => chapters.find((chapter) => chapter.id === id);
export const chaptersOf = (phaseId: string) => chapters.filter((chapter) => chapter.phaseId === phaseId);
