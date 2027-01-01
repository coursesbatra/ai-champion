import { Suspense, use } from "react";
import type { Chapter } from "../../../data/chapters";
import { loadSkill } from "../../../skills";
import type { Lesson } from "../../../types/lesson";
import { RichText } from "../../RichText";
import { SkillFile } from "../../SkillFile";
import { Lead } from "../../ui/Lead";
import { Note } from "../../ui/Note";

export function AgentSection({ lesson, chapter }: { lesson: Lesson; chapter: Chapter }) {
  return (
    <>
      <Lead>
        Build this chapter's project with an AI coding agent. The SKILL file tells the agent what to build. Watch it work
        in Demo mode, or write the code yourself with a coach in Practise mode.
      </Lead>
      <Note variant="warning" icon="🎯">
        <RichText text={lesson.whatIs.problemStatement} />
      </Note>
      <Suspense fallback={<p>Loading the SKILL file…</p>}>
        <ProjectSkill chapter={chapter} />
      </Suspense>
    </>
  );
}

function ProjectSkill({ chapter }: { chapter: Chapter }) {
  const skill = use(loadSkill(chapter.id));
  return <SkillFile skill={skill} folder={projectFolder(chapter)} />;
}

/** Chapters 1–5 are separate projects. Chapters 6–12 all add to the same one. */
function projectFolder({ number, id }: Chapter) {
  if (number < 6) return { name: id, isNew: true };
  return { name: "knowledge-assistant", isNew: number === 6 };
}
