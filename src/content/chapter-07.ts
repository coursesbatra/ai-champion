import type { Lesson } from "../types/lesson";
import { database, llmAccess, uv } from "./common";
import { capstoneFile as file } from "./knowledgeAssistant";

const lesson: Lesson = {
  subtitle: "find the right passages first, then let the model answer from them",
  whatIs: {
    summary:
      "RAG means Retrieval-Augmented Generation. The model does not know your company. So you search your documents first, put the best passages into the prompt, and ask the model to answer only from them, with sources.",
    terms: [
      { term: "retrieval", meaning: "Finding the relevant chunks." },
      { term: "grounding", meaning: "The answer is based on the text you gave, not on what the model remembers." },
      { term: "context assembly", meaning: "Building the prompt from chunks, rules and the question." },
      { term: "similarity threshold", meaning: "Chunks below this score are ignored." },
      { term: "citation", meaning: "A mark such as [1] that shows where a fact comes from." },
    ],
    problemStatement:
      "Build a document Q&A assistant. It answers from your PDFs, shows the document and page for each fact, says so when it does not know, and never uses a document the user may not read.",
    goals: ["Explain RAG from start to end", "Write a vector search that checks permissions inside the SQL", "Build a prompt with numbered sources", "Return citations people can check", "Record tokens and time of every LLM call"],
  },
  prerequisites: [uv, database, llmAccess, { name: "The sample PDFs from chapter 6", why: "They must be in the database." }],
  setup: {
    dependencies: [{ name: "anthropic", why: "The LLM writes the answer. Everything else is already installed." }],
    commands: [{ label: "In `knowledge-assistant/backend`", command: "uv add anthropic" }],
    note: "With an API key, put `ANTHROPIC_API_KEY=...` in `.env`. The option `--env-file .env` in this chapter's commands gives it to the SDK. With `ant auth login` you need no key.",
  },
  concepts: [
    { title: "RAG or fine-tuning?", text: "RAG changes what the model reads. Fine-tuning changes how the model behaves. For facts that change, choose RAG: you update a document and the next answer is right. You also get sources and permissions. Fine-tuning can help with a special style or format, but it is a poor way to store facts." },
    { title: "The quality of retrieval is the limit", text: "If the right chunk is not in the prompt, the best model cannot answer. So when an answer is wrong, look at the chunks first. That is why our script has `--search-only`." },
    { title: "Top-K and threshold work together", text: "Top-K limits how much you send. The threshold removes weak results. Without a threshold, \"Who won the world cup?\" also gets five chunks, and the model tries to do something with them. We found 0.6 by looking at real scores. Your documents may need another value." },
    {
      title: "Permissions belong in the query",
      text: "If you filter after the search, or only in the UI, one forgotten check is a data leak. If the database never returns a forbidden chunk, neither the model nor the browser can show it.",
      code: {
        file: "permissions.sql",
        language: "sql",
        code: `-- && means: the two lists have at least one role in common
WHERE d.tenant_id = 'acme'
  AND d.allowed_roles && ARRAY['employee']`,
      },
    },
    { title: "Let it say \"I do not know\"", text: "A model wants to help, so it guesses. Give it an exact sentence for the case that the sources do not have the answer. And if the search finds nothing at all, do not call the model: that is free, fast and always right." },
  ],
  build: [
    { title: "Vector search with permissions", description: "The user is a required argument. You cannot forget it.", files: [file("backend/app/services/retrieval.py")] },
    { title: "One door to the LLM", description: "Every call goes through this file, so errors and usage are handled in one place. `yield from` passes the text on, piece by piece. You can see what each feature costs from the first day.", files: [file("backend/app/core/usage.py"), file("backend/app/services/llm.py")] },
    { title: "Build the prompt and answer", description: "Each chunk becomes a numbered source. The model cites the number, and your code knows which document it is.", files: [file("backend/app/services/rag.py")] },
    { title: "A command line tool to try it", description: "You see the answer and the sources, without any UI.", files: [file("backend/scripts/ask.py")] },
    {
      title: "Look at the search first",
      description: "These four commands do not call the LLM. Compare what Asha and Hana get for the same question.",
      command: 'uv run python -m scripts.ask "How many days of leave do I get?" --search-only\nuv run python -m scripts.ask "Who won the world cup?" --search-only\nuv run python -m scripts.ask "What does a level 4 engineer earn?" --search-only\nuv run python -m scripts.ask "What does a level 4 engineer earn?" --search-only --user hana@acme.test',
      expect: "Sources:\n  [1] Employee Handbook, page 1 (score 0.80)\n  [2] Employee Handbook, page 2 (score 0.71)\n\nSources:          <- the world cup: nothing relevant\n\nSources:          <- Asha is not in HR\n\nSources:          <- Hana is\n  [1] HR Salary Bands, page 1 (score 0.85)",
    },
    { title: "Now with the model", description: "Ask something the handbook answers, and something it only seems to answer, such as sick leave.", command: 'uv run --env-file .env python -m scripts.ask "How many days of leave do I get?"\nuv run --env-file .env python -m scripts.ask "How many sick days do I get?"', tip: "The second question finds chunks about leave, but not the answer. Good grounding means the model says so." },
  ],
  flow: {
    intro: "Retrieve first, generate second.",
    nodes: [
      { id: "user", label: "User", icon: "🙋" },
      { id: "search", label: "vector_search", icon: "🔎" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
      { id: "prompt", label: "build_prompt", icon: "📝" },
      { id: "llm", label: "Claude", icon: "🧠" },
    ],
    flows: [
      {
        name: "Answer with sources",
        steps: [
          { from: "user", to: "search", label: "How many days of leave do I get?" },
          { from: "search", to: "db", label: "Question vector + company + roles" },
          { from: "db", to: "search", label: "The closest chunks Asha may read" },
          { from: "search", to: "prompt", label: "Only chunks with a score of 0.6 or more" },
          { from: "prompt", to: "llm", label: "Rules + numbered sources + question" },
          { from: "llm", to: "user", label: "24 days [1], streamed" },
        ],
      },
      {
        name: "Nothing found",
        steps: [
          { from: "user", to: "search", label: "Who won the world cup?" },
          { from: "search", to: "db", label: "Search" },
          { from: "db", to: "search", label: "All scores are below 0.6" },
          { from: "search", to: "user", label: "I could not find this. The LLM is not called." },
        ],
      },
    ],
  },
  interview: [
    { question: "Explain RAG end-to-end.", answer: "Before: parse documents, cut them into chunks, embed them, store them with metadata and permissions. For each question: embed it, search for the closest chunks the user may read, build a prompt with numbered sources, generate an answer, and return it with citations. Then measure both parts, retrieval and generation." },
    { question: "RAG vs fine-tuning?", answer: "RAG for knowledge: it can change every day, has sources, and respects permissions. Fine-tuning for behaviour: style, format, a narrow task. They can be combined, but try a good prompt and RAG first, because they are cheaper to change." },
    { question: "How do you improve retrieval?", answer: "Measure first. Then, in this order: clean the extracted text, adjust the chunks, add metadata filters, use hybrid search, rewrite the query, add a reranker. Change one thing at a time and run the evaluation again." },
    { question: "What is reranking?", answer: "A second, more careful step. The fast search returns, for example, 50 candidates. A reranker reads the question and each candidate together and sorts them better. You keep the best 5. It is more precise, but adds time and cost." },
    { question: "How does RAG reduce hallucinations, and where does it fail?", answer: "The model reads the facts instead of remembering them. It still fails if the search brings wrong, old or contradicting chunks, or if the model adds its own knowledge. Clear rules, a \"not found\" answer, citations and a faithfulness check help." },
  ],
};

export default lesson;
