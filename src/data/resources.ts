export const resources = [
  { topic: "Python tutorial", when: "Chapter 1", url: "https://docs.python.org/3/tutorial/" },
  { topic: "uv (Python packages)", when: "Every chapter", url: "https://docs.astral.sh/uv/" },
  { topic: "FastAPI", when: "Chapters 2, 11", url: "https://fastapi.tiangolo.com/tutorial/" },
  { topic: "Claude API", when: "Chapters 3, 4, 9", url: "https://platform.claude.com/docs" },
  { topic: "OpenAI API (alternative)", when: "Chapters 3, 4", url: "https://platform.openai.com/docs" },
  { topic: "Hugging Face Learn", when: "Chapter 5", url: "https://huggingface.co/learn" },
  { topic: "pgvector", when: "Chapters 6, 8", url: "https://github.com/pgvector/pgvector" },
  { topic: "LangChain", when: "Chapter 9", url: "https://docs.langchain.com/" },
  { topic: "LangGraph", when: "Chapter 9", url: "https://docs.langchain.com/oss/python/langgraph/overview" },
  { topic: "Model Context Protocol", when: "Chapter 10", url: "https://modelcontextprotocol.io/docs/getting-started/intro" },
  { topic: "PyTorch", when: "After the course", url: "https://pytorch.org/tutorials/" },
];

export const stack = [
  { layer: "Frontend", choice: "React, Next.js, TypeScript, Tailwind", purpose: "Chat UI, uploads and admin screens" },
  { layer: "Backend", choice: "Python, FastAPI, Pydantic", purpose: "APIs, validation and orchestration" },
  { layer: "LLM", choice: "Claude API (or OpenAI)", purpose: "Generation, structured output and tool calls" },
  { layer: "Orchestration", choice: "Direct API first, then LangGraph", purpose: "Workflows with state and approval" },
  { layer: "Data", choice: "PostgreSQL + pgvector; Redis later", purpose: "Application data, vector search and caching" },
  { layer: "Model ecosystem", choice: "Hugging Face", purpose: "Free embedding models" },
  { layer: "Operations", choice: "Docker, cloud, logs and evaluation", purpose: "Packaging, deployment and quality" },
];

export const studyPlan = [
  { activity: "Concept learning", share: "about 30%", what: "The Learn step, then the official docs" },
  { activity: "Hands-on implementation", share: "about 55%", what: "The Build it step: type the code, run it, change it" },
  { activity: "Revision and interviews", share: "about 15%", what: "Answer the questions, draw one architecture" },
];
