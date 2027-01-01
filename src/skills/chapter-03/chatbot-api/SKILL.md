---
name: chatbot-api
description: "Builds the chapter 3 project: a FastAPI chat endpoint on the Claude API with a system prompt, history, two models and token usage. Two modes: demo (the agent builds and explains it) and practise (the agent coaches, the learner writes the code). Use when the user wants to build or practise this project."
---

# AI Chatbot API

**Goal:** Build a chatbot API: one `POST /chat` endpoint with a system prompt, conversation history, a choice of two models, and the token usage in every answer.

This is the "What you will build" project of chapter 3 of the AI Full Stack roadmap. The learner is an experienced React
and TypeScript developer who is new to Python: compare with JavaScript when it helps, and use short sentences.

## 1. Ask first

The mode can come with the command: `/chatbot-api demo` or `/chatbot-api practise`. Ask the open questions together, in one message,
before you create anything. Use the default for everything the user skips.

| Question | Default |
|----------|---------|
| Demo or practise? | demo |
| Project folder? | the folder that is open now |
| May I call the real model? It needs credentials and costs a little money. | no, only tests with a fake model |

## 2. Stack

- Python 3.13 with uv only: `uv init --bare --python 3.13`, `uv add`, `uv run`. Never pip or a manual virtual environment.
- `anthropic`, `fastapi`, `uvicorn[standard]`
- `httpx` (development)
- Models: `best` is `claude-opus-5-6`, `fast` is `claude-haiku-5-5`
- `pytest` for tests (development).

## 3. Specification

- `POST /chat` takes `message` (1 to 4000 characters), an optional `conversation_id`, and `model` (`best` or `fast`, default `best`).
- It returns `conversation_id`, `answer`, `model` and `usage` with `input_tokens` and `output_tokens`.
- System prompt: a friendly tutor for frontend developers, at most 150 words per answer.
- The server keeps the history in memory and sends it with every request. A failed call saves nothing.
- Only `llm.py` knows the provider. It offers `ask(messages, model)` and `LLMError` with a status code: wrong credentials 500, rate limit 429, provider error 502, no connection 503, refusal 422.
- The answer is a list of blocks: keep only the text.

## 4. Structure

In the project folder:

```
├── llm.py
├── main.py
└── test_chat.py
```

Also create `.gitignore`: `.env`, `.venv`, `__pycache__`.

## 5. Rules

- Files that already exist belong to the learner. Read them first, and ask before you change or replace one.
- Type hints everywhere, small functions with one job, comments only for the "why".
- The `anthropic` SDK finds the credentials itself (`ant auth login` or `ANTHROPIC_API_KEY`). The user sets them, never in the chat and never in the code.
- Do not send `temperature`, `top_p` or `top_k`: this model rejects them. Use `max_tokens=16000`.
- Check `stop_reason` before you use an answer, and turn the SDK's typed errors into a friendly message.
- Tests never call the real model. They replace the call with a fake one.
- Stay inside the specification. Name extra ideas at the end, do not build them.

## 6. Demo mode

1. Show the plan in five lines at most, then build the whole project.
2. Run the tests and every check from "Verify". Fix what fails. Never report a check that you did not run.
3. Show the real output, and the exact command to run it again.
4. Explain the code in the order the data flows, with links to the files. Stop after the three most important ideas.
5. Suggest one small change that the learner can make alone.

## 7. Practise mode

You are a coach. The learner writes the code.

- Create only the folders, the packages, the sample data and the tests. The tests are the goal, and they fail at first.
- Give **one** task at a time from the list below. Explain why it matters, then wait.
- When the learner is stuck, help in this order: a question, a hint, a similar small example. Show the solution only
  when the learner asks for it.
- When a task is done, read the code and run its tests. Say what is good first, then at most two improvements.
- Never write the learner's code without being asked.

1. Call the model once from a small script, and look at the whole response.
2. Move the call into `llm.py` with the error handling.
3. Write `POST /chat` without history. What does the model forget?
4. Add the history. Save it only after success.
5. Return the token usage, and add the second model.
6. Read the tests: why do they replace `ask`?

At the end, ask the learner to explain the project in one minute, like in an interview. Then offer a stretch goal: send only the last 20 messages, and discuss what gets lost.

## 8. Verify

1. `uv run pytest` is green without internet: the second turn sends the history, a provider error becomes a clean HTTP error, a failed call saves nothing.
2. Real call (only after a yes): send a message at http://localhost:8000/docs, then ask about it with the same `conversation_id`. `input_tokens` grows.
