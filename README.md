# AI Full Stack Champion

A hands-on learning site: 12 chapters to become AI full stack engineer.
Based on `90_day_frontend_to_ai_full_stack_roadmap.pdf`, with the layout of `code-champion`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

- `src/content/chapter-XX.ts`: the text of each chapter
- `src/demos/`: the real project code that the lessons show. Chapters 6–12 build one project, `knowledge-assistant`.
- `src/skills/chapter-XX/`: the SKILL.md for the project of each chapter, for the AI Agent step
- Progress is saved in the browser (localStorage). There is no login and no backend.
