export interface CodeSnippet {
  file: string;
  language: string;
  code: string;
}

export interface Image {
  src: string;
  alt: string;
  caption?: string;
}

export interface FlowNode {
  id: string;
  label: string;
  icon: string;
}

export interface FlowStep {
  from: string;
  to: string;
  label: string;
}

export interface Flow {
  name: string;
  steps: FlowStep[];
}

export interface FlowDiagram {
  intro: string;
  nodes: FlowNode[];
  flows: Flow[];
}

/** One idea of the chapter: short text, and code when it makes the idea clearer. */
export interface Concept {
  title: string;
  text: string;
  code?: CodeSnippet;
}

export interface BuildStep {
  title: string;
  description: string;
  command?: string;
  files?: CodeSnippet[];
  /** What the learner should see when the step works. */
  expect?: string;
  tip?: string;
}

export interface InterviewQuestion {
  question: string;
  answer: string;
}

/** Every chapter follows the same steps, in the order of LESSON_SECTIONS. Texts may contain `code`. */
export interface Lesson {
  subtitle: string;
  whatIs: {
    summary: string;
    terms: { term: string; meaning: string }[];
    problemStatement: string;
    goals: string[];
  };
  prerequisites: { name: string; why: string; check?: string; link?: string }[];
  setup: {
    dependencies: { name: string; why: string }[];
    commands: { label: string; command: string }[];
    note?: string;
  };
  concepts: Concept[];
  build: BuildStep[];
  screenshots?: Image[];
  flow: FlowDiagram;
  /** Shown on the Interview page, grouped by milestone. */
  interview: InterviewQuestion[];
}

export const LESSON_SECTIONS = [
  { id: "what", label: "What is it?", icon: "💡" },
  { id: "prerequisites", label: "Prerequisites", icon: "🧰" },
  { id: "setup", label: "Set-up", icon: "⚙️" },
  { id: "learn", label: "Learn", icon: "📖" },
  { id: "build", label: "Build it", icon: "🛠️" },
  { id: "flow", label: "How it flows", icon: "🎬" },
  { id: "agent", label: "AI Agent", icon: "🤖" },
] as const;

export type LessonSectionId = (typeof LESSON_SECTIONS)[number]["id"];
