import type { Lesson } from "../types/lesson";
import { llmAccess } from "./common";
import { capstoneFile as file } from "./knowledgeAssistant";

const lesson: Lesson = {
  subtitle: "put it online, watch it, and tell its story",
  whatIs: {
    summary:
      "A project on your laptop convinces nobody. In this chapter you pack the app into containers, test it on every push, put it online with safe secrets, watch tokens and speed, and write a README that gets you interviews.",
    terms: [
      { term: "Docker image", meaning: "Your app with everything it needs, in one package." },
      { term: "Docker Compose", meaning: "Starts several containers together with one file." },
      { term: "CI/CD", meaning: "Tests, and then deployment, run by themselves on every push." },
      { term: "health check", meaning: "An endpoint that says: I am alive and can reach my database." },
      { term: "p95 latency", meaning: "95% of requests are faster than this. Better than an average." },
      { term: "prompt caching", meaning: "The provider reuses the fixed start of your prompt, which is cheaper." },
    ],
    problemStatement:
      "Deploy the Knowledge Assistant: database, API and frontend in containers, secrets outside the code, tests in CI, usage and logs visible, and a README that explains your decisions.",
    goals: ["Write small and safe Docker images", "Start the whole system with one command", "Run tests and the evaluation in GitHub Actions", "See cost, speed and errors", "Present the project in an interview"],
  },
  prerequisites: [
    { name: "Chapter 11", why: "The complete app runs on your computer." },
    { name: "Docker Desktop, running", why: "Builds and runs the containers.", check: "docker compose version" },
    { name: "A GitHub account", why: "For CI, and it is your portfolio." },
    { name: "A place to host it", why: "Any service or server that runs containers and PostgreSQL with pgvector. Check the price first, and that it supports pgvector." },
    llmAccess,
  ],
  setup: {
    dependencies: [{ name: "nothing new", why: "This chapter is about configuration, not packages." }],
    commands: [
      { label: "Stop the database of chapter 6. The volume with its data stays.", command: "docker stop knowledge-db" },
      { label: "In `knowledge-assistant`, create `.env` from the example and fill in all three values", command: 'cp .env.example .env\npython -c "import secrets; print(secrets.token_hex(32))"' },
    ],
    note: "Here you need a real API key, because a container cannot use your personal login. Create a separate key with a low spending limit. Use only letters and numbers for the database password, because it is part of a URL.",
  },
  concepts: [
    { title: "Layers make builds fast", text: "Docker keeps every step that did not change. Copy the lock file and install packages first, and your code last. Then a change in your code does not install everything again." },
    { title: "Secrets come from outside", text: "Never in the image, never in Git. Everybody who has the image can read its layers. The app gets them as environment variables at start-up. If a key was in Git once, deleting it is not enough: create a new one." },
    { title: "Only one door", text: "Look at `ports` in the Compose file. Only the frontend is open. API and database talk to each other on a private network. What is not reachable cannot be attacked from outside." },
    { title: "What to watch in an AI app", text: "The usual: errors, p95 latency, database health. And the new: tokens and cost per user and feature, time to the first word, how often the answer is \"not found\", and thumbs up or down. Do not log questions or documents: they contain personal data." },
    {
      title: "How to spend less",
      text: "Measure first, with the table `llm_usage`. Then: fewer chunks, shorter history, no LLM call when nothing was found (you have that), a smaller model for simple tasks, prompt caching for a long fixed start. After each change, run your evaluation. Cheaper and wrong is not cheaper.",
      code: {
        file: "usage.sql",
        language: "sql",
        code: `SELECT feature, count(*) AS calls,
       sum(input_tokens) AS input, sum(output_tokens) AS output,
       percentile_cont(0.95) WITHIN GROUP (ORDER BY seconds) AS p95_seconds
FROM llm_usage
WHERE created_at > now() - interval '7 days'
GROUP BY feature;`,
      },
    },
  ],
  build: [
    { title: "Pack the backend", description: "The embedding model is downloaded during the build, so the first user does not wait. The app runs as a normal user, not as root.", files: [file("backend/Dockerfile"), file("backend/.dockerignore")] },
    { title: "Pack the frontend", description: "Add the line with `output` to your `next.config.ts`. Keep all lines that are already there: Tailwind needs them.", files: [file("frontend/next.config.ts"), file("frontend/Dockerfile"), file("frontend/.dockerignore")] },
    { title: "Start everything together", description: "`depends_on` with `service_healthy` waits until the database can really answer.", files: [file(".env.example"), file("docker-compose.yml")], command: "docker compose up --build -d\ndocker compose ps\ndocker compose exec backend python -m scripts.setup_db", tip: "Open http://localhost:3000 and log in as `hana@acme.test`. This database is new and empty, so upload a PDF in the documents page." },
    { title: "Test on every push", description: "GitHub starts a real PostgreSQL, runs all tests and the evaluation, and builds the frontend. No API key is needed.", files: [file(".github/workflows/ci.yml")] },
    { title: "Put it online", description: "Every host is a little different, but the steps are the same. 1. Create a PostgreSQL database with pgvector. 2. Deploy the backend image with `DATABASE_URL`, `JWT_SECRET` and `ANTHROPIC_API_KEY` as secrets, and keep it private if the host can. 3. Deploy the frontend image with `BACKEND_URL`. 4. Use https, and do not set `COOKIE_SECURE`. 5. Run the set-up script once.", tip: "Before you share the link: change the demo passwords in `setup_db.py`, upload only invented documents, and set a spending limit for the key. Strangers will try it." },
    { title: "Write the README", description: "A recruiter reads it for one minute. Show the result first, then your decisions. Honest limitations make you look more senior, not less.", files: [file("README.template.md")] },
    { title: "Practise your demo", description: "Three minutes: the problem, a question with sources, the same question as another user (\"not found\"), an approval, the evaluation table. Then one decision you would make differently today." },
  ],
  flow: {
    intro: "From your commit to a running app.",
    nodes: [
      { id: "you", label: "git push", icon: "👩‍💻" },
      { id: "ci", label: "GitHub Actions", icon: "🧪" },
      { id: "image", label: "Docker images", icon: "📦" },
      { id: "cloud", label: "Your host", icon: "☁️" },
      { id: "user", label: "Users", icon: "🙋" },
    ],
    flows: [
      {
        name: "Deploy",
        steps: [
          { from: "you", to: "ci", label: "A push starts the workflow" },
          { from: "ci", to: "image", label: "Tests, evaluation and build are green" },
          { from: "image", to: "cloud", label: "New containers start, secrets come from the host" },
          { from: "cloud", to: "user", label: "/health is ok: users get the new version" },
        ],
      },
      {
        name: "A test fails",
        steps: [
          { from: "you", to: "ci", label: "A change breaks the permission filter" },
          { from: "ci", to: "you", label: "test_roles_protect_documents fails. Nothing is deployed." },
        ],
      },
    ],
  },
  interview: [
    { question: "How would you scale RAG?", answer: "Find the bottleneck first. Ingestion: a queue and workers. API: stateless, so add containers, and move rate limits and agent state from memory to Redis or PostgreSQL. Database: a good index, read replicas. LLM: request higher limits, cache, use a second provider." },
    { question: "How do you reduce LLM cost?", answer: "Measure tokens per feature. Send fewer, better chunks. Limit the history. Route simple tasks to a smaller model. Use prompt caching, and batch processing for work that can wait. Check quality with the evaluation after each step." },
    { question: "How do you handle high concurrency?", answer: "LLM requests wait most of the time, so threads or async help. Limit the database pool and do not hold a connection while the model writes. Limit requests per user, use timeouts, and answer with a clear 429 before everything gets slow." },
    { question: "How do you monitor quality?", answer: "Offline: an evaluation set in CI. Online: thumbs up and down, the rate of \"not found\", and a judge model on a small sample. Look at bad cases every week and add them to the evaluation set." },
    { question: "How do you prevent sensitive data from leaking?", answer: "Permissions in the query, tenant from the login, no content in logs, encryption, secrets in a secret manager. Know what the LLM provider stores and for how long. Test access across companies automatically, and keep an audit log." },
  ],
};

export default lesson;
