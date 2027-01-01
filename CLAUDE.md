# AI Champion: project guide

Learning site (React 19 + TypeScript + Vite, CSS Modules) for the 90-day roadmap PDF in this folder. It keeps the layout
of `../code-champion`, without its members login and encryption.

## Where things live

- `src/types/lesson.ts`: the `Lesson` type and `LESSON_SECTIONS` (7 steps: what, prerequisites, setup, learn, build, flow, agent)
- `src/data/phases.ts`, `chapters.ts`: 6 milestones, 12 chapters. Chapter ids (`chapter-01`) are URLs, content file names and progress keys.
- `src/content/chapter-XX.ts`: lesson text, loaded lazily. Texts may contain `code` in backticks (`RichText`).
- `src/demos/`: learner code, imported with `?raw`, excluded from the site's tsconfig. Chapters 1–5 are separate projects;
  chapters 6–12 all add to `demos/knowledge-assistant`.
- `src/skills/chapter-XX/<name>/SKILL.md`: one per chapter, for the AI Agent step. It builds the same project as `problemStatement`
  and the Build step: change them together. It has a demo and a practise mode. Never name one AI tool in it.
- `interview` in each chapter's content is shown on `/interview`, not in the chapter.
- `src/hooks/useProgress.ts`: completed steps in localStorage, by step id. Do not rename the ids in `LESSON_SECTIONS`.

## Rules

- Every component has its own folder: `Name.tsx`, `Name.module.css` (if styled), `index.ts`. Use the theme variables from `styles/global.css`.
- Demo code must run. After a change, run its tests (`uv run python -m pytest`), and copy real output into `expect`.
- A demo file must work in the chapter that introduces it: it may only import files from that chapter or earlier.
- Python: always uv, never pip. LLM calls: official `anthropic` SDK, only from the backend.
- Write for a frontend developer: short sentences, compare with JavaScript, explain why before how.
