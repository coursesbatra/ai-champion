import type { Lesson } from "../types/lesson";
import { demoFiles } from "./demoFiles";

import { uv } from "./common";

const file = demoFiles(
  import.meta.glob<string>("../demos/chapter-05/*", { query: "?raw", import: "default", eager: true }),
  "chapter-05",
);

const lesson: Lesson = {
  subtitle: "teach your computer that \"slow page\" and \"faster website\" belong together",
  whatIs: {
    summary:
      "An embedding is a list of numbers that describes the meaning of a text. Texts with a similar meaning get similar numbers. So you can search by meaning, even when no word is the same.",
    terms: [
      { term: "vector", meaning: "A list of numbers. Here: 384 numbers per text." },
      { term: "embedding model", meaning: "Turns text into a vector. It does not write text." },
      { term: "cosine similarity", meaning: "How much two vectors point in the same direction. 1 means the same." },
      { term: "semantic search", meaning: "Search by meaning." },
      { term: "keyword search", meaning: "Search by words that both texts share." },
      { term: "top-K", meaning: "The K best results." },
    ],
    problemStatement:
      "Create a knowledge base with 50 technical questions. For a new question, find the closest ones. Run keyword search next to it and compare the results.",
    goals: ["Explain what an embedding is", "Create embeddings on your own computer, for free", "Calculate cosine similarity yourself", "Know when keyword search is the better choice"],
  },
  prerequisites: [uv, { name: "Chapter 1", why: "This chapter is plain Python. No API key needed." }, { name: "About 300 MB of free disk space", why: "For the packages and the model." }],
  setup: {
    dependencies: [
      { name: "fastembed", why: "Runs small embedding models from Hugging Face without a graphics card." },
      { name: "numpy", why: "Fast calculations with lists of numbers." },
      { name: "pytest", why: "Tests." },
    ],
    commands: [{ label: "Create the project", command: "uv init --bare --python 3.13 chapter-05\ncd chapter-05\nuv add fastembed numpy\nuv add --dev pytest" }],
    note: "The first run downloads the model, which takes a moment. On Windows you may see a warning about symlinks. You can ignore it.",
  },
  concepts: [
    {
      title: "Meaning as a position",
      text: "Imagine a map where every text has a place. \"How do I undo a commit?\" is close to \"revert my last Git change\" and far from \"center a div\". A real map has 2 directions, this model uses 384. A single number means nothing to us, only the distances do.",
    },
    {
      title: "Cosine similarity",
      text: "Multiply the two vectors number by number, add everything up (the dot product), and divide by both lengths. Only the direction counts, not the length.",
      code: {
        file: "cosine.py",
        language: "python",
        code: `a = [1, 2]
b = [2, 4]     # the same direction, twice as long

dot = 1 * 2 + 2 * 4                                       # 10
length_a = (1**2 + 2**2) ** 0.5                           # 2.236
length_b = (2**2 + 4**2) ** 0.5                           # 4.472
print(round(dot / (length_a * length_b), 2))              # 1.0: the same meaning`,
      },
    },
    { title: "Scores are relative", text: "With this model, even unrelated texts often get 0.6. So 0.7 is not \"70% correct\". Look at real results to find a good limit for your own data, and find it again if you change the model." },
    { title: "Never mix models", text: "Each model has its own map. Vectors from two models cannot be compared, even if they have the same size. If you change the model, you embed everything again. So save the model name next to your data." },
    { title: "Semantic is not always better", text: "Meaning is great for natural questions. It is weak for exact codes, names and ids, such as `VPN-809`. Keyword search is the opposite. In chapter 8 you combine both." },
  ],
  build: [
    { title: "Add the knowledge base", description: "50 questions from your daily work. Add your own if you like.", files: [file("questions.json")] },
    { title: "Write both searches", description: "`semantic_search` compares the query with every question. That is fine for 50 texts. For millions you need an index, which comes in the next chapter.", files: [file("search.py")] },
    {
      title: "Compare them",
      description: "Type a question in your own words. This is real output:",
      command: "uv run python search.py",
      expect: `Search (Enter to quit): my page is slow

SEMANTIC
  0.79  How do I make a website load faster?
  0.74  How do I speed up a slow SQL query?
  0.67  How do I make a page accessible to screen readers?

KEYWORD
  1.00  Why does my React component render twice?
  1.00  What is the difference between merge and rebase?
  1.00  What is the difference between let, const and var?`,
      tip: "Keyword search only found shared words such as \"my\" and \"is\". The best answer shares no word with the query!",
    },
    { title: "Test it", description: "The last test fails if somebody changes to a model that understands less.", files: [file("test_search.py")], command: "uv run pytest", expect: "3 passed" },
    { title: "Look for mistakes", description: "Try 10 queries and write down what surprises you: another language, a typing error, one single word, `CSRF`. This is the habit that makes you good at retrieval." },
  ],
  flow: {
    intro: "You embed the knowledge base once, and the query every time, with the same model.",
    nodes: [
      { id: "q", label: "50 questions", icon: "📋" },
      { id: "user", label: "You", icon: "🙋" },
      { id: "model", label: "Embedding model", icon: "🧭" },
      { id: "vec", label: "Vectors", icon: "🔢" },
      { id: "rank", label: "Cosine + sort", icon: "🏆" },
    ],
    flows: [
      { name: "Prepare", steps: [{ from: "q", to: "model", label: "All 50 texts" }, { from: "model", to: "vec", label: "50 vectors with 384 numbers each" }] },
      {
        name: "Search",
        steps: [
          { from: "user", to: "model", label: "my page is slow" },
          { from: "model", to: "rank", label: "One query vector" },
          { from: "vec", to: "rank", label: "Compare it with every stored vector" },
          { from: "rank", to: "user", label: "The three closest questions" },
        ],
      },
    ],
  },
  interview: [
    { question: "What are embeddings?", answer: "Vectors that represent meaning. A model is trained so that similar texts get vectors close to each other. We use them for search, recommendations, grouping and finding duplicates." },
    { question: "Why vector search?", answer: "People do not use the same words as the documents. Vector search finds the passage about \"annual leave\" for the question \"how many holidays do I get?\". The price: you need a model and an index, and exact terms can be missed." },
    { question: "What is cosine similarity?", answer: "The cosine of the angle between two vectors: dot product divided by both lengths. It ignores length and compares direction. If the vectors already have length 1, it is simply the dot product." },
    { question: "Semantic vs keyword search?", answer: "Semantic finds the same meaning in other words. Keyword finds exact terms, is fast, and is easy to explain. Real systems often combine them: hybrid search." },
    { question: "What is an embedding model, and how do you choose one?", answer: "A model that returns one vector per text. Compare on your own data: quality, languages, maximum input length, vector size (storage and speed), price, and whether the data may leave your company. Changing it later means embedding everything again." },
  ],
};

export default lesson;
