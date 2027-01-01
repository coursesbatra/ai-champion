import chatImage from "../assets/screenshots/chat.png";
import documentsImage from "../assets/screenshots/documents.png";
import type { Lesson } from "../types/lesson";
import { database, llmAccess, uv } from "./common";
import { capstoneFile as file } from "./knowledgeAssistant";

const lesson: Lesson = {
  subtitle: "your home game: a React UI on top of everything you built",
  whatIs: {
    summary:
      "The backend works, but only in a terminal. Now you add an API with login, and a Next.js app with streaming answers, citations, chat history and document management. Your frontend experience pays off in this chapter.",
    terms: [
      { term: "SSE", meaning: "Server-Sent Events: the server sends small messages over one open HTTP response." },
      { term: "JWT", meaning: "A signed token that says who you are." },
      { term: "httpOnly cookie", meaning: "A cookie that JavaScript cannot read." },
      { term: "BFF", meaning: "Backend for Frontend: the browser talks to Next.js, and Next.js talks to the API." },
      { term: "RBAC", meaning: "Role-based access control: your role decides what you may do." },
    ],
    problemStatement:
      "Build the complete product: login, chat with streaming and citations, chat history, and an admin page to upload and delete documents. Every rule is checked in the backend, and tests prove it.",
    goals: ["Put services behind clean FastAPI routes", "Stream an LLM answer from Python to React", "Keep tokens and keys away from browser JavaScript", "Design the state of a chat", "Prove permissions with tests"],
  },
  prerequisites: [uv, database, llmAccess, { name: "Node.js 22 or newer", why: "For Next.js.", check: "node --version", link: "https://nodejs.org/" }],
  setup: {
    dependencies: [
      { name: "fastapi, uvicorn, python-multipart", why: "The API with file uploads." },
      { name: "pyjwt", why: "Creates and checks login tokens." },
      { name: "next, react, tailwindcss", why: "The frontend. `create-next-app` installs them." },
    ],
    commands: [
      { label: "In `knowledge-assistant/backend`", command: 'uv add fastapi "uvicorn[standard]" python-multipart pyjwt' },
      { label: "In `knowledge-assistant`, create the frontend", command: 'npx create-next-app@latest frontend --ts --tailwind --app --no-src-dir --eslint --import-alias "@/*" --use-npm --disable-git --yes' },
      { label: "Create the folders", command: 'cd frontend\nmkdir -p lib hooks components app/session "app/api/[...path]"' },
    ],
    note: "This is a big chapter. Finish login and chat first, then take the documents page.",
  },
  concepts: [
    { title: "SSE or WebSockets?", text: "The answer flows in one direction: from server to browser. SSE does that over normal HTTP, so login, proxies and logs work as usual. WebSockets are for both directions at the same time, such as voice or editing together. Because we send a POST, we read the stream with `fetch`, not with `EventSource`." },
    {
      title: "What the stream looks like",
      text: "Each event has a name and one line of JSON, and ends with an empty line. Sources come first, so the UI can show them early. Errors are events too: when the stream has started, the status 200 is already sent.",
      code: {
        file: "POST /api/chat",
        language: "text",
        code: `event: sources
data: [{"id": 1, "title": "Employee Handbook", "page": 1, ...}]

event: text
data: "You get 24 "

event: text
data: "days [1]."

event: done
data: {"chat_id": "..."}`,
      },
    },
    { title: "Where do secrets live?", text: "The LLM key: only in the environment of FastAPI. The login token: in an httpOnly cookie, so an XSS attack cannot steal it. The Next.js server reads the cookie and adds the `Authorization` header. The browser never sees either of them." },
    { title: "Chat state", text: "Messages are a list, and only the last one changes while it streams. So the update function touches only the last item. Around it you need `streaming`, `error`, the chat id, and an `AbortController` for the Stop button. A `useState` hook is enough. You do not need Redux." },
    { title: "Hiding is not protecting", text: "The UI hides the upload form from normal users. That is for comfort. Anyone can send the request by hand, so FastAPI checks the role again. Security lives in the backend, always." },
    { title: "Model output is untrusted", text: "We show the answer as plain text. If you want Markdown, use a library that does not allow raw HTML. Never use `dangerouslySetInnerHTML` with something a model wrote." },
  ],
  screenshots: [
    { src: chatImage, alt: "The chat page: a question about leave, the answer with a citation, and the opened source text", caption: "Chat with citations" },
    { src: documentsImage, alt: "The documents page with an upload form and two documents", caption: "Documents, as an admin" },
  ],
  build: [
    { title: "Login and rate limit", description: "`CurrentUser` and `AdminUser` are types you can put on any route. If the type is there, the check is there.", files: [file("backend/app/core/auth.py"), file("backend/app/core/limits.py")] },
    { title: "The routes", description: "Thin routes: check, call a service, return. In `chat.py`, look at how a generator becomes a stream.", files: [file("backend/app/api/auth.py"), file("backend/app/api/documents.py"), file("backend/app/api/chat.py"), file("backend/app/api/agents.py"), file("backend/app/api/admin.py")] },
    { title: "Connect everything", description: "The log line has the path, the status and the time, but never the question.", files: [file("backend/app/main.py")] },
    { title: "Prove that it is safe", description: "These are the most important tests of the project: roles, companies and private chats. No test calls the LLM.", files: [file("backend/tests/conftest.py"), file("backend/tests/test_security.py")], command: "uv run python -m pytest", expect: "9 passed" },
    { title: "Start the API", description: "Leave this terminal open.", command: "uv run --env-file .env uvicorn app.main:app --reload" },
    { title: "The secure bridge in Next.js", description: "One route logs in and sets the cookie. The other one passes every `/api/...` request on. Both run only on the server.", files: [file("frontend/lib/backend.ts"), file("frontend/app/session/route.ts"), file("frontend/app/api/[...path]/route.ts")] },
    { title: "Read the stream", description: "A network packet can end in the middle of an event. The buffer solves that. Interviewers like this detail.", files: [file("frontend/lib/api.ts"), file("frontend/lib/sse.ts"), file("frontend/hooks/useChat.ts")] },
    { title: "The components", description: "This is your daily work, so make it yours: better design, Markdown, your own component library.", files: [file("frontend/components/Login.tsx"), file("frontend/components/Chat.tsx"), file("frontend/components/Documents.tsx"), file("frontend/app/page.tsx")] },
    { title: "Try the whole product", description: "Open http://localhost:3000. Log in as `asha@acme.test`, then as `hana@acme.test`. The password is `learn-ai-2027`. Ask both about the salary of a level 4 engineer.", command: "npm run dev", tip: "Does login not work in Safari? It does not accept `Secure` cookies on localhost. Start with `COOKIE_SECURE=false npm run dev`." },
  ],
  flow: {
    intro: "From the keyboard to the first word on the screen.",
    nodes: [
      { id: "react", label: "React (useChat)", icon: "⚛️" },
      { id: "next", label: "Next.js proxy", icon: "🌉" },
      { id: "api", label: "FastAPI", icon: "⚡" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
      { id: "llm", label: "Claude", icon: "🧠" },
    ],
    flows: [
      {
        name: "Ask a question",
        steps: [
          { from: "react", to: "next", label: "POST /api/chat, the browser adds the cookie" },
          { from: "next", to: "api", label: "Cookie becomes Authorization: Bearer ..." },
          { from: "api", to: "db", label: "Load the user, search in allowed documents" },
          { from: "api", to: "react", label: "event: sources" },
          { from: "api", to: "llm", label: "The prompt with numbered sources" },
          { from: "llm", to: "api", label: "Text, piece by piece" },
          { from: "api", to: "react", label: "event: text, again and again" },
          { from: "api", to: "db", label: "Save question, answer and sources" },
          { from: "api", to: "react", label: "event: done with the chat id" },
        ],
      },
      {
        name: "Log in",
        steps: [
          { from: "react", to: "next", label: "POST /session with email and password" },
          { from: "next", to: "api", label: "POST /api/login" },
          { from: "api", to: "db", label: "Compare with the Argon2 hash" },
          { from: "api", to: "next", label: "A signed token, valid for 8 hours" },
          { from: "next", to: "react", label: "Set-Cookie: httpOnly. React never sees the token." },
        ],
      },
    ],
  },
  interview: [
    { question: "How do you stream LLM responses in React?", answer: "The backend forwards text pieces as SSE. In React, read `response.body` with a reader, keep incomplete events in a buffer, and append each piece to the last message. Add an AbortController to stop, handle errors inside the stream, and use `aria-live` for screen readers." },
    { question: "SSE vs WebSockets?", answer: "SSE is one direction, normal HTTP, simple to operate. WebSockets are both directions and keep a stateful connection, which makes load balancing and login harder. For chat with an LLM, SSE is usually enough." },
    { question: "How do you design chat state?", answer: "The server is the source of truth for saved chats. The client keeps the open messages, the streaming flag, the error and the abort controller. Update only the last message while streaming. In long chats, render memoized messages so old ones do not render again." },
    { question: "Where do API keys live?", answer: "Only on the server, in environment variables or a secret manager. Never in the browser bundle, so never with the prefix `NEXT_PUBLIC_`. Rotate them, use different keys per environment, and set spending limits." },
    { question: "How do you enforce document permissions?", answer: "In the retrieval query, with the tenant and the roles of the logged-in user. Roles are read from the database for each request, so a removed role stops working at once. The UI only mirrors the rules, and automated tests try to break them." },
  ],
};

export default lesson;
