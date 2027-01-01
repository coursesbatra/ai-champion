import type { Lesson } from "../types/lesson";
import { database, llmAccess, uv } from "./common";
import { capstoneFile as file } from "./knowledgeAssistant";

const lesson: Lesson = {
  subtitle: "the model chooses the next step, your code keeps control",
  whatIs: {
    summary:
      "Until now your code decided every step. An agent is a model in a loop: it chooses a tool, looks at the result, and decides what to do next. That is powerful, so you also build the brakes.",
    terms: [
      { term: "workflow", meaning: "Your code defines the steps. The same path every time." },
      { term: "agent", meaning: "The model decides the steps while it runs." },
      { term: "state", meaning: "What the agent knows so far: messages, results, approvals." },
      { term: "LangGraph", meaning: "A library for workflows with state: nodes, edges, pauses." },
      { term: "checkpointer", meaning: "Saves the state, so a paused run can continue later." },
      { term: "human in the loop", meaning: "A person approves before something important happens." },
    ],
    problemStatement:
      "Give the assistant three tools: search documents, read a whole policy, and create an action item. The first two only read. The third one changes data, so it must wait for a human \"yes\".",
    goals: ["Decide between a workflow and an agent", "Write tools that respect the user's permissions", "Build a graph with nodes, edges and state", "Pause for approval and continue afterwards", "Test an agent without calling a model"],
  },
  prerequisites: [uv, database, llmAccess, { name: "`tool_calling.py` from chapter 4", why: "The same loop. LangGraph adds state and pauses." }],
  setup: {
    dependencies: [{ name: "langgraph", why: "The graph, the state and the pause. We call the model with the SDK you already know." }],
    commands: [{ label: "In `knowledge-assistant/backend`", command: "uv add langgraph" }],
    note: "What about LangChain? It has ready-made parts around models and tools, and LangGraph comes from the same team. You do not need it here. Learn the plain version first, then you understand what a framework does for you.",
  },
  concepts: [
    { title: "Use the simplest thing that works", text: "If you can write the steps down in advance, write a workflow: it is cheaper, faster and easier to test. RAG from chapter 7 is a workflow. Use an agent when the path depends on what it finds on the way." },
    {
      title: "A graph is a state machine",
      text: "Think of a reducer. A node gets the state and returns a change. Edges say what comes next. A conditional edge looks at the state and chooses.",
      code: {
        file: "tiny_graph.py",
        language: "python",
        code: `import operator
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    steps: Annotated[list[str], operator.add]   # new items are appended


graph = StateGraph(State)
graph.add_node("think", lambda state: {"steps": ["thought"]})
graph.add_node("act", lambda state: {"steps": ["acted"]})
graph.add_edge(START, "think")
graph.add_edge("think", "act")
graph.add_conditional_edges("act", lambda s: END if len(s["steps"]) > 3 else "think", ["think", END])

print(graph.compile().invoke({"steps": []}))
# {'steps': ['thought', 'acted', 'thought', 'acted']}`,
      },
    },
    { title: "The model suggests, your code decides", text: "The user id never comes from the model. If it were a tool argument, a clever prompt could change it. Our tools get the user from the login, and the same SQL filter as in chapter 7 protects the documents." },
    { title: "Pause with interrupt()", text: "`interrupt()` stops the graph and saves the state. Minutes or days later, `Command(resume=True)` continues at that point. Our checkpointer keeps the state in memory. In production you save it in PostgreSQL." },
    { title: "Short-term and long-term memory", text: "The messages of this run are short-term memory. Long-term memory is what you save in a database and load again in a later conversation. Save little, and let people see and delete it." },
    { title: "Every agent needs limits", text: "A maximum number of steps, a small list of tools, approval for changes, and a log of every call. Without them, an agent can run in circles and spend money." },
  ],
  build: [
    { title: "Write the tools", description: "The description tells the model when to use a tool, so write it with care. `NEEDS_APPROVAL` is a list in your code, not a request in a prompt.", files: [file("backend/app/services/tools.py")] },
    { title: "Build the graph", description: "Three nodes: `model`, `approval` and `tools`. Read `route` first: it is the heart of the agent.", files: [file("backend/app/services/agent.py")] },
    { title: "Test the brakes", description: "A scripted model asks for an action. The test proves that nothing is created without a yes, and that one yes cannot be used twice. `conftest.py` starts the whole app, so you add it in chapter 11 and run this test then.", files: [file("backend/tests/test_agent.py")] },
    { title: "Talk to your agent", description: "Ask a question about a rule, then ask for a reminder. Say yes once and no once.", files: [file("backend/scripts/agent_chat.py")], command: "uv run --env-file .env python -m scripts.agent_chat", expect: "You (Enter to quit): Remind me to book my leave\nThe agent wants to run create_action_item: {'title': 'Book annual leave'}\nAllow it? (y/n) y\n\nAssistant: Done! I created an action item to book your annual leave.", tip: "The words of the answer are different every time. The approval question is not." },
  ],
  flow: {
    intro: "The loop: model, maybe approval, tools, and back to the model.",
    nodes: [
      { id: "user", label: "User", icon: "🙋" },
      { id: "model", label: "model node", icon: "🧠" },
      { id: "approval", label: "approval node", icon: "✋" },
      { id: "tools", label: "tools node", icon: "🔧" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Create an action item",
        steps: [
          { from: "user", to: "model", label: "Remind me to book my leave" },
          { from: "model", to: "approval", label: "tool_use: create_action_item" },
          { from: "approval", to: "user", label: "interrupt(): do you allow this?" },
          { from: "user", to: "approval", label: "Command(resume=True)" },
          { from: "approval", to: "tools", label: "approved = True" },
          { from: "tools", to: "db", label: "INSERT for the logged-in user" },
          { from: "tools", to: "model", label: "tool_result: created" },
          { from: "model", to: "user", label: "Done!" },
        ],
      },
      {
        name: "Only reading",
        steps: [
          { from: "user", to: "model", label: "What is the rule for remote work?" },
          { from: "model", to: "tools", label: "search_documents: no approval needed" },
          { from: "tools", to: "db", label: "Hybrid search with permissions" },
          { from: "tools", to: "model", label: "The passages" },
          { from: "model", to: "user", label: "Three days per week, page 2" },
        ],
      },
    ],
  },
  interview: [
    { question: "What is an agent?", answer: "An LLM that runs in a loop with tools, and decides itself which step comes next and when it is done. The important part is around it: limits, permissions, approval, logs and evaluation." },
    { question: "Agent vs RAG?", answer: "RAG is a fixed path: search, then answer. An agent can choose to search, search again, read a document or act. RAG can be one of its tools. Choose RAG if it solves the problem, because it is cheaper and more predictable." },
    { question: "How does tool calling work?", answer: "You send tool descriptions with a schema. The model answers with a tool name and arguments, and stops. Your code checks permissions, runs the tool and sends the result back with the same id. This repeats until the model gives a final answer." },
    { question: "What is LangGraph, and why use it?", answer: "A library that describes an agent as a graph with shared state. You get saved state, pauses for people, retries and streaming. For a simple loop, 30 lines of your own code are enough. It pays off when runs are long or must pause." },
    { question: "Why do agents need state?", answer: "Each model call is stateless. State holds the messages, tool results and approvals, so the agent can continue after a pause or a crash, and you can see later what happened." },
  ],
};

export default lesson;
