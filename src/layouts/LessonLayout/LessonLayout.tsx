import { Suspense, use } from "react";
import { Outlet, useParams } from "react-router-dom";
import { Breadcrumb } from "../../components/Breadcrumb";
import { LessonStepTabs } from "../../components/LessonStepTabs";
import { Card } from "../../components/ui/Card";
import { loadLesson } from "../../content";
import { findPhase } from "../../data/phases";
import { findChapter, type Chapter } from "../../data/chapters";
import { useProgress } from "../../hooks/useProgress";
import { NotFoundPage } from "../../pages/NotFoundPage";
import { LESSON_SECTIONS, type Lesson } from "../../types/lesson";
import styles from "./LessonLayout.module.css";

/** Shared with every step page through useOutletContext(). */
export interface LessonContext {
  chapter: Chapter;
  lesson: Lesson;
}

/** Breadcrumb + sticky step tabs. The current step renders in <Outlet />. */
export function LessonLayout() {
  const { chapterId = "" } = useParams();
  const { isDone } = useProgress();
  const chapter = findChapter(chapterId);
  const phase = chapter && findPhase(chapter.phaseId);
  if (!chapter || !phase) return <NotFoundPage />;

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Roadmap", to: "/" },
          { label: phase.name, to: `/${phase.id}` },
          { label: `Chapter ${chapter.number}: ${chapter.title}` },
        ]}
      />
      <LessonStepTabs
        sections={LESSON_SECTIONS.map((section) => ({ ...section, done: isDone(chapter.id, section.id) }))}
        basePath={`/learn/${chapter.id}`}
        color={phase.color}
      />
      <div className={styles.content}>
        <Suspense fallback={<Card padding="lg">Loading the lesson…</Card>}>
          <LoadedLesson key={chapter.id} chapter={chapter} />
        </Suspense>
      </div>
    </>
  );
}

function LoadedLesson({ chapter }: { chapter: Chapter }) {
  const lesson = use(loadLesson(chapter.id));
  return <Outlet context={{ chapter, lesson } satisfies LessonContext} />;
}
