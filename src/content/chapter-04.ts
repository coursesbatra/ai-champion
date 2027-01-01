import type { Lesson } from "../types/lesson";
import { demoFiles } from "./demoFiles";

import { llmAccess, uv } from "./common";

const file = demoFiles(
  import.meta.glob<string>("../demos/chapter-04/*", { query: "?raw", import: "default", eager: true }),
  "chapter-04",
);

const lesson: Lesson = {
  subtitle: "from nice text to data that your code can use",
  whatIs: {
    summary:
      "Your code cannot work with a friendly paragraph. It needs fields and types. With structured outputs, the model fills in a Pydantic model. With tool calling, it can ask your code to do something.",
    terms: [
      { term: "zero-shot / few-shot", meaning: "A prompt without examples, or with a few examples of good answers." },
      { term: "structured output", meaning: "The answer follows a schema that you define." },
      { term: "tool calling", meaning: "The model asks for a function and its arguments. Your code runs it." },
      { term: "streaming", meaning: "You show the words while the model writes them." },
      { term: "hallucination", meaning: "The model states something false as if it were true." },
    ],
    problemStatement:
      "Build an AI Resume Analyzer. Input: a resume (text or PDF) and a job description. Output: validated JSON with a summary, matching skills, gaps and a match level. It must never invent experience.",
    goals: [
      "Write prompts with clear rules, data and examples",
      "Get validated objects from an LLM with Pydantic",
      "Read text from an uploaded PDF, safely",
      "Understand tool calling step by step, without a framework",
      "Handle refused, cut-off and invalid answers",
    ],
  },
  prerequisites: [uv, { name: "Chapter 3", why: "LLM calls and error handling." }, llmAccess, { name: "A PDF resume with real text", why: "Use your own. A scanned image has no text to read." }],
  setup: {
    dependencies: [
      { name: "anthropic", why: "`messages.parse()` returns a Pydantic object." },
      { name: "pypdf", why: "Reads the text of a PDF." },
      { name: "python-multipart", why: "FastAPI needs it for forms and file uploads." },
      { name: "fastapi, uvicorn, pytest, httpx", why: "The API and its tests." },
    ],
    commands: [{ label: "Create the project", command: 'uv init --bare --python 3.13 chapter-04\ncd chapter-04\nuv add anthropic pypdf python-multipart fastapi "uvicorn[standard]"\nuv add --dev pytest httpx' }],
    note: "A new terminal does not know your API key any more. Set it again, or use `ant auth login`.",
  },
  concepts: [
    {
      title: "A good prompt is a good ticket",
      text: "Write it for a smart colleague who does not know your project: the role, the goal, the rules, and what to do when something is missing. Put data between tags, so the model can see where your instructions end.",
      code: {
        file: "prompt.txt",
        language: "text",
        code: `You compare a resume with a job description for a recruiter.     <- role and goal
- Use only facts written in the resume. Never guess.              <- rules
- If a skill is missing, list it as a gap.                        <- what to do when...
Example: the job asks for "Kubernetes", the resume says "Docker". <- few-shot
Kubernetes is a gap.

<resume> ... </resume>                                            <- data, clearly marked
<job_description> ... </job_description>`,
      },
    },
    {
      title: "Structured outputs",
      text: "\"Please answer in JSON\" works most of the time, and breaks your app the rest of the time. With a schema, the provider makes the output follow it, and Pydantic checks it again. Use `Literal` for a fixed set of values. Field descriptions are part of the prompt.",
    },
    {
      title: "Valid is not the same as true",
      text: "A schema guarantees the form, never the content. To get fewer hallucinations: give the facts in the prompt, allow \"not found\" as an answer, ask for evidence (our `reasoning` field), and let a person decide what matters. Here, a person decides about the candidate.",
    },
    {
      title: "Tool calling is a conversation",
      text: "You describe your functions. The model answers \"please call `get_open_jobs` with skill=React\" and stops. Your code runs the function and sends the result back. Then the model writes the final answer. The model never runs anything itself, so you stay in control.",
    },
    {
      title: "Always check why it stopped",
      text: "Every answer has a `stop_reason`. `end_turn` is a normal ending. `max_tokens` means cut off. `tool_use` means it waits for your function. `refusal` means it declined. Only use the output after a normal ending.",
    },
  ],
  build: [
    { title: "Design the answer first", description: "Like the props of a component, the schema is a contract. Your frontend can trust it.", files: [file("schema.py")] },
    { title: "Write the analyzer", description: "`messages.parse` takes the Pydantic class and returns an object of that class.", files: [file("analyzer.py")] },
    { title: "Accept text or a PDF", description: "An upload is data from a stranger: limit its size and expect broken files.", files: [file("main.py")] },
    { title: "Test it", description: "The tests check your code around the model, not the model itself.", files: [file("test_analyze.py")], command: "uv run pytest", expect: "3 passed" },
    {
      title: "Analyze your own resume",
      description: "Open http://localhost:8000/docs, upload your PDF and paste a real job description for an AI Full Stack Engineer. The gaps are a nice study plan.",
      command: "uv run uvicorn main:app --reload",
      tip: "A resume is personal data, and it is sent to the provider. Use your own, or an invented one.",
    },
    { title: "Try tool calling with streaming", description: "This small loop is the heart of every agent. You meet it again in chapter 9.", files: [file("tool_calling.py")], command: "uv run python tool_calling.py" },
  ],
  flow: {
    intro: "Two ways to use a model: fill in a form, or ask for a tool.",
    nodes: [
      { id: "client", label: "Client", icon: "🖥️" },
      { id: "api", label: "FastAPI", icon: "⚡" },
      { id: "code", label: "Your code", icon: "🐍" },
      { id: "model", label: "Claude", icon: "🧠" },
      { id: "pyd", label: "Pydantic", icon: "🛡️" },
    ],
    flows: [
      {
        name: "Analyze a resume",
        steps: [
          { from: "client", to: "api", label: "PDF + job description" },
          { from: "api", to: "code", label: "Check the size, read the text" },
          { from: "code", to: "model", label: "Rules, data and the schema" },
          { from: "model", to: "pyd", label: "JSON that follows the schema" },
          { from: "pyd", to: "client", label: "A validated ResumeAnalysis" },
        ],
      },
      {
        name: "Call a tool",
        steps: [
          { from: "code", to: "model", label: "Question + list of tools" },
          { from: "model", to: "code", label: "tool_use: get_open_jobs(skill=React)" },
          { from: "code", to: "model", label: "tool_result: two jobs" },
          { from: "model", to: "code", label: "The final answer, word by word" },
        ],
      },
    ],
  },
  interview: [
    { question: "What makes a good prompt?", answer: "A clear goal, the context, explicit rules, data separated from instructions, and a defined answer for \"I do not know\". Add a few examples when the format or the judgment is hard to describe. Then test it with real cases and keep it in version control like code." },
    { question: "Function calling vs ordinary prompting?", answer: "With ordinary prompting you get text, and you must guess what it means. With function calling, the model returns the name of a function and arguments that match a schema. Your code validates them, runs the function and sends back the result." },
    { question: "What is structured output?", answer: "An answer that is forced to follow a schema. It removes parsing problems. It does not make the content true, and you still handle refusals and cut-off answers." },
    { question: "How do you reduce hallucinations?", answer: "Give the model the facts (RAG), tell it to use only those, allow it to say that something is missing, ask for sources, and measure it with a test set. You can reduce hallucinations, but not to zero. So design the product for that." },
    { question: "How do you validate model output?", answer: "In layers. First the stop reason. Then the schema, with Pydantic. Then business rules, such as \"this id exists and the user may see it\". Treat model output like user input: never run it or show it as HTML without checks." },
  ],
};

export default lesson;
