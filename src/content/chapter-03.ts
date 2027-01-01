import type { Lesson } from "../types/lesson";
import { demoFiles } from "./demoFiles";

import { uv } from "./common";

const file = demoFiles(
  import.meta.glob<string>("../demos/chapter-03/*", { query: "?raw", import: "default", eager: true }),
  "chapter-03",
);

const lesson: Lesson = {
  subtitle: "understand what the model does, then call it from your backend",
  whatIs: {
    summary:
      "A large language model (LLM) predicts the next piece of text, again and again. You send messages, it sends text back. In this chapter you put a clean and safe API around that call.",
    terms: [
      { term: "token", meaning: "A piece of text, often a part of a word. You pay per token." },
      { term: "context window", meaning: "How many tokens the model can see at once: your input plus its answer." },
      { term: "inference", meaning: "Using a trained model. Training is how the model was made." },
      { term: "system prompt", meaning: "Your rules for the model. The user does not write them." },
      { term: "temperature", meaning: "How much chance decides the next token. Low is predictable, high is varied." },
      { term: "stateless", meaning: "The API remembers nothing. You send the whole conversation every time." },
    ],
    problemStatement:
      "Build a chatbot API: one `POST /chat` endpoint with a system prompt, conversation history, a choice of two models, and the token usage in every answer.",
    goals: [
      "Explain how an LLM writes text",
      "Call an LLM from Python without putting a key in your code",
      "Keep a conversation going with a stateless API",
      "Turn provider errors into clean HTTP errors",
      "Test AI code without network and without cost",
    ],
  },
  prerequisites: [
    uv,
    { name: "Chapter 2", why: "FastAPI routes, Pydantic models and tests." },
    { name: "A Claude Console account", why: "For API access. It is separate from a claude.ai subscription, and calls cost money. Set a low spending limit first.", link: "https://platform.claude.com/" },
  ],
  setup: {
    dependencies: [
      { name: "anthropic", why: "The official Python SDK for the Claude API." },
      { name: "fastapi, uvicorn", why: "Your API, like in the last chapter." },
      { name: "pytest, httpx", why: "Tests." },
    ],
    commands: [
      { label: "Create the project", command: 'uv init --bare --python 3.13 chapter-03\ncd chapter-03\nuv add anthropic fastapi "uvicorn[standard]"\nuv add --dev pytest httpx' },
      { label: "Give the SDK access, option A: sign in with the `ant` command line tool. No key to copy.", command: "ant auth login" },
      {
        label: "Option B: create an API key in the Console and set it in this terminal only",
        command: '# macOS, Linux, Git Bash\nexport ANTHROPIC_API_KEY="your-key"\n\n# Windows PowerShell\n$env:ANTHROPIC_API_KEY = "your-key"',
      },
    ],
    note: "You find `ant` at github.com/anthropics/anthropic-cli (for Windows: the zip on the releases page). On Windows, keep the project in a short path such as `C:\\dev`, because the SDK has long file names. `claude-opus-5-6` needs 30-day data retention: if your organization has zero data retention, use `claude-opus-5-5`.",
  },
  concepts: [
    {
      title: "AI, machine learning, deep learning, generative AI",
      text: "Each one is a part of the one before. Machine learning finds patterns in data instead of following written rules. Deep learning does it with large neural networks. Generative AI is deep learning that creates something new: text, images or code. An LLM is generative AI for text.",
    },
    {
      title: "One token at a time",
      text: "The model reads all tokens so far and gives every possible next token a probability. One is chosen, added to the text, and the process repeats. The model does not look up facts in a database. That is why it can write something false in perfect sentences.",
      code: {
        file: "The idea",
        language: "text",
        code: `"The capital of France is"  ->  " Paris" 97%   " a" 1%   " the" 1% ...
"The capital of France is Paris"  ->  "." 88%   "," 9% ...`,
      },
    },
    {
      title: "Messages and roles",
      text: "A conversation is a list of messages with the role `user` or `assistant`. Your rules go into `system`. To continue the conversation, you send the old messages again plus the new one. So a long chat costs more with every turn.",
      code: {
        file: "messages.py",
        language: "python",
        code: `messages = [
    {"role": "user", "content": "My name is Asha."},
    {"role": "assistant", "content": "Nice to meet you, Asha!"},
    {"role": "user", "content": "What is my name?"},   # works, because the history is there
]`,
      },
    },
    {
      title: "Temperature, and what replaced it",
      text: "Temperature 0 picks the most likely token almost every time, higher values allow surprises. You need this for interviews, and many models still have the setting. The newest Claude models reject it with an error: there you control the style with your prompt, and how deeply the model thinks with `effort`.",
    },
    {
      title: "Keys stay on the server",
      text: "Anyone can read the code and the network calls of a browser. A key there is a public key, and other people will spend your money. The browser talks to your API, and only your API talks to the provider.",
    },
  ],
  build: [
    { title: "Wrap the LLM call", description: "Only `llm.py` knows the provider. The rest of your app sees `ask()` and `LLMError`. If you change the provider one day, you change one file.", files: [file("llm.py")] },
    { title: "Build the chat endpoint", description: "The server keeps the history and the client only sends an id. A failed call saves nothing, so the conversation stays clean.", files: [file("main.py")] },
    { title: "Test without calling the model", description: "`monkeypatch` replaces `ask` with a fake. The tests are fast, free, and give the same result every time.", files: [file("test_chat.py")], command: "uv run pytest", expect: "2 passed" },
    {
      title: "Talk to it",
      description: "Open http://localhost:8000/docs and send a message. Copy the `conversation_id` into the second request and ask about the first one. Compare `usage.input_tokens`: it grows.",
      command: "uv run uvicorn main:app --reload",
      tip: 'Try `"model": "fast"` too. Compare the speed and the quality of the two answers.',
    },
  ],
  flow: {
    intro: "The model remembers nothing between two calls. Your API does.",
    nodes: [
      { id: "client", label: "Client", icon: "🖥️" },
      { id: "api", label: "FastAPI /chat", icon: "⚡" },
      { id: "mem", label: "Conversations", icon: "🗂️" },
      { id: "llm", label: "llm.ask()", icon: "🔌" },
      { id: "model", label: "Claude", icon: "🧠" },
    ],
    flows: [
      {
        name: "Second message",
        steps: [
          { from: "client", to: "api", label: "message + conversation_id" },
          { from: "api", to: "mem", label: "Load the earlier messages" },
          { from: "mem", to: "llm", label: "History + the new message" },
          { from: "llm", to: "model", label: "System prompt + all messages" },
          { from: "model", to: "llm", label: "Text blocks and token usage" },
          { from: "llm", to: "mem", label: "Save both new messages" },
          { from: "api", to: "client", label: "Answer, model and usage" },
        ],
      },
      {
        name: "Provider is busy",
        steps: [
          { from: "client", to: "api", label: "A new message" },
          { from: "api", to: "llm", label: "ask()" },
          { from: "llm", to: "model", label: "The SDK tries again twice" },
          { from: "model", to: "llm", label: "Still 429: RateLimitError" },
          { from: "llm", to: "client", label: "HTTP 429 with a friendly message. Nothing is saved." },
        ],
      },
    ],
  },
  interview: [
    { question: "How does an LLM generate text?", answer: "It turns the input into tokens and predicts a probability for every possible next token. One is sampled and added, and this repeats until the model decides to stop or reaches the limit. It predicts likely text, it does not look up the truth." },
    { question: "What is a token?", answer: "The unit a model reads and writes, often a part of a word. Limits and prices are per token, and output usually costs more than input. The same text has different token counts in different models." },
    { question: "What is a context window?", answer: "The maximum number of tokens in one request: system prompt, history, documents and answer together. A big window does not mean you should fill it. More input is slower and more expensive, and important facts can get lost in it." },
    { question: "Training vs inference?", answer: "Training adjusts the weights of the model with huge amounts of data. It is slow, expensive and rare. Inference uses the finished weights to answer a request. Your prompts do not change the weights." },
    { question: "What does temperature change?", answer: "How the next token is chosen. Low: nearly always the most likely one. High: less likely ones get a chance. It does not make a model more truthful, and even 0 does not guarantee the same answer twice. Some new models do not offer it any more." },
  ],
};

export default lesson;
