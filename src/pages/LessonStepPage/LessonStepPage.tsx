import { useOutletContext, useParams } from "react-router-dom";
import { LessonSection } from "../../components/lesson-sections/LessonSection";
import { Badge } from "../../components/ui/Badge";
import { ButtonLink } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { chapters } from "../../data/chapters";
import { useProgress } from "../../hooks/useProgress";
import type { LessonContext } from "../../layouts/LessonLayout";
import { LESSON_SECTIONS } from "../../types/lesson";
import { NotFoundPage } from "../NotFoundPage";
import styles from "./LessonStepPage.module.css";

/** Route "/learn/:chapterId/:stepId": one step of a chapter. */
export function LessonStepPage() {
  const { stepId } = useParams();
  const { chapter, lesson } = useOutletContext<LessonContext>();
  const { isDone, toggleStep } = useProgress();

  const current = LESSON_SECTIONS.findIndex((section) => section.id === stepId);
  if (current === -1) return <NotFoundPage />;

  const section = LESSON_SECTIONS[current];
  const previous = LESSON_SECTIONS[current - 1];
  const next = LESSON_SECTIONS[current + 1];
  const nextChapter = chapters[chapter.number]; // number starts at 1, so this is the following chapter

  // Shown at the top and in the footer. Both show the same saved state.
  const completeCheckbox = (
    <label className={styles.complete}>
      <input
        type="checkbox"
        checked={isDone(chapter.id, section.id)}
        onChange={() => toggleStep(chapter.id, section.id)}
      />
      Mark as Completed
    </label>
  );

  return (
    <Card key={section.id} padding="lg" className={styles.page}>
      <header>
        <div className={styles.top}>
          <Badge>
            Step {current + 1} of {LESSON_SECTIONS.length}
          </Badge>
          {completeCheckbox}
        </div>
        <h1 className={styles.title}>
          {section.icon} {section.label}
        </h1>
        <p className={styles.subtitle}>
          Chapter {chapter.number}, {chapter.title}: {lesson.subtitle}
        </p>
      </header>

      <LessonSection id={section.id} lesson={lesson} chapter={chapter} />

      <footer className={styles.footer}>
        {previous ? (
          <ButtonLink to={`/learn/${chapter.id}/${previous.id}`} variant="secondary">
            ← Previous
          </ButtonLink>
        ) : (
          <span />
        )}
        <div className={styles.forward}>
          {completeCheckbox}
          {next ? (
            <ButtonLink to={`/learn/${chapter.id}/${next.id}`}>Next →</ButtonLink>
          ) : nextChapter ? (
            <ButtonLink to={`/learn/${nextChapter.id}`}>Next chapter →</ButtonLink>
          ) : (
            <ButtonLink to="/milestones">🎉 See your milestones</ButtonLink>
          )}
        </div>
      </footer>
    </Card>
  );
}
