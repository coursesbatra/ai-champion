import type { Lesson } from "../types/lesson";
import { database, uv } from "./common";
import { capstoneFile as file } from "./knowledgeAssistant";

const lesson: Lesson = {
  subtitle: "write a tool once, use it in every AI client",
  whatIs: {
    summary:
      "Your search tool only works inside your own agent. The Model Context Protocol (MCP) is a standard plug for AI tools. Put your tools behind an MCP server, and editors, chat apps and other agents can use them.",
    terms: [
      { term: "host", meaning: "The app the person uses, such as an editor or a chat app." },
      { term: "client", meaning: "The part of the host that talks to one server." },
      { term: "server", meaning: "Your program that offers tools and data." },
      { term: "tool", meaning: "An action. The model decides when to use it." },
      { term: "resource", meaning: "Data to read, such as a list of documents. The app decides." },
      { term: "prompt", meaning: "A ready-made request. The person picks it." },
    ],
    problemStatement:
      "Build an MCP server for the company knowledge: one tool to search, one to read a document, a resource with all titles, and a prompt. Then connect to it with your own client, and with a real AI app.",
    goals: ["Explain host, client and server", "Know when to use a tool, a resource or a prompt", "Write an MCP server with the Python SDK", "See how a client discovers tools", "Know the security questions"],
  },
  prerequisites: [uv, database, { name: "Chapter 9", why: "The server uses the same functions from `tools.py`." }, { name: "An MCP client (optional)", why: "For example Claude Code or VS Code. Your own small client works without any account." }],
  setup: {
    dependencies: [{ name: "mcp", why: "The official Python SDK. This lesson uses version 2." }],
    commands: [{ label: "In `knowledge-assistant/backend`", command: 'uv add "mcp>=2"' }],
    note: "Many tutorials on the web show version 1 with `FastMCP`. In version 2 the class is called `MCPServer`.",
  },
  concepts: [
    { title: "The problem: M × N", text: "5 AI apps and 10 systems would need 50 integrations. With a standard in the middle, you need 5 clients and 10 servers. USB did the same for cables." },
    { title: "Is MCP not just REST?", text: "REST is for programmers: you read the docs and write code for each endpoint. An MCP client asks the server at run time: what can you do? It gets names, descriptions and schemas that a model understands. Behind it, your MCP server can still call a REST API." },
    { title: "Two ways to connect", text: "stdio: the client starts your server as a local process and talks over standard input and output. That is simple, and for one person. Streamable HTTP: the server runs somewhere and many people connect. Then you need login and encryption." },
    { title: "Never print() in a stdio server", text: "Standard output carries the protocol. One `print` breaks the connection. Use `logging`, which writes to standard error." },
    { title: "Sequential or parallel?", text: "Two searches that do not need each other can run at the same time. Steps that need an earlier result must wait. And actions that change data should run one after the other, each with its own approval." },
    { title: "Security questions", text: "Who is the user? What may they see? Does the tool change something? Ours only reads, works for one user set at start-up, and uses the same SQL filter. `create_action_item` is missing on purpose: we do not control how another app asks for approval. Install servers from others with the same care as any program." },
  ],
  build: [
    { title: "Write the server", description: "The functions are short, because the work is already done in `tools.py`. The docstring is the description that the model reads, and the type hints become the schema.", files: [file("backend/mcp_server.py")] },
    { title: "Write a small client", description: "It starts the server, asks what it can do, calls a tool and reads a resource. No LLM is involved.", files: [file("backend/scripts/mcp_client.py")] },
    { title: "Test the connection", description: "The user is Asha, so the salary bands must not appear in the list.", command: "uv run python -m scripts.mcp_client", expect: '- search_knowledge_base: Find passages about a topic in the company documents. Returns title, page and text.\n- get_document: Read one whole document. Use the exact title from a search result.\n\nResult: [{"title": "Employee Handbook", "page": 2, "text": "Remote work. Employees can work from home ...\n\nDocuments: Employee Handbook' },
    { title: "Connect a real AI app", description: "This is the command for Claude Code. Other apps have a settings file with the same parts: command, arguments and environment. Use the full path to your folder.", command: "claude mcp add company-knowledge --env MCP_USER_EMAIL=asha@acme.test -- uv run --directory C:/dev/knowledge-assistant/backend python mcp_server.py", tip: "Then ask: \"What is our home office budget?\" The app shows you which tool it wants to call." },
  ],
  flow: {
    intro: "The client learns what the server can do while it runs.",
    nodes: [
      { id: "host", label: "Host app + LLM", icon: "💬" },
      { id: "client", label: "MCP client", icon: "🔌" },
      { id: "server", label: "MCP server", icon: "🧰" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Discover",
        steps: [
          { from: "host", to: "client", label: "Start the configured server" },
          { from: "client", to: "server", label: "Connect, then tools/list" },
          { from: "server", to: "client", label: "Names, descriptions and schemas" },
          { from: "client", to: "host", label: "The model now knows two new tools" },
        ],
      },
      {
        name: "Call a tool",
        steps: [
          { from: "host", to: "client", label: "The model wants search_knowledge_base" },
          { from: "client", to: "server", label: "tools/call with the query" },
          { from: "server", to: "db", label: "Hybrid search, only Asha's documents" },
          { from: "db", to: "server", label: "Matching chunks" },
          { from: "server", to: "host", label: "The result goes back to the model" },
        ],
      },
    ],
  },
  interview: [
    { question: "What problem does MCP solve?", answer: "It replaces many custom integrations between AI apps and systems with one protocol. You write a server once, and every compatible client can use it." },
    { question: "MCP vs REST?", answer: "REST is a general style for APIs, and a developer writes the integration. MCP is made for AI apps: discovery at run time, descriptions for a model, and the types tool, resource and prompt. An MCP server often wraps existing REST APIs, so they complement each other." },
    { question: "What is an MCP server?", answer: "A program that offers tools, resources and prompts through the protocol, either locally over stdio or remotely over HTTP. It contains no LLM. The model is on the host side." },
    { question: "How are tools discovered?", answer: "After connecting, the client sends `tools/list`. The server returns the name, description and input schema of each tool. The host gives these to the model. So a good description directly improves how well the tool is used." },
    { question: "How should tool execution be secured?", answer: "Authenticate the user, check permissions in the server for every call, validate arguments, and offer as few tools as possible. Ask for approval before changes, log every call, and treat results as untrusted text. Use OAuth for remote servers." },
  ],
};

export default lesson;
