import { Suspense, use } from "react";
import { PageIntro } from "../../components/PageIntro";
import { QuestionList } from "../../components/QuestionList";
import { Card } from "../../components/ui/Card";
import { Checklist } from "../../components/ui/Checklist";
import { loadLesson } from "../../content";
import { systemDesignQuestions, interviewHabit } from "../../data/interview";
import { phases } from "../../data/phases";
import { chapters, chaptersOf } from "../../data/chapters";
import styles from "./InterviewPage.module.css";

let allLessons: Promise<unknown> | null = null;
/** Starts every download at the same time. */
const loadAll = () => (allLessons ??= Promise.all(chapters.map((chapter) => loadLesson(chapter.id))));

export function InterviewPage() {
  return (
    <>
      <PageIntro
        title="Interview preparation"
        text="With your experience, interviewers expect trade-offs, not definitions. Connect every AI idea to the architecture of a real application."
      />
      <div className={styles.list}>
        <Card padding="lg">
          <h2>🏛️ System design</h2>
          <QuestionList questions={systemDesignQuestions} />
        </Card>
        <Suspense fallback={<Card padding="lg">Loading the questions of all chapters…</Card>}>
          <ChapterQuestions />
        </Suspense>
        <Card padding="lg">
          <h2>🔁 After every chapter</h2>
          <Checklist items={interviewHabit} />
        </Card>
      </div>
    </>
  );
}

function ChapterQuestions() {
  use(loadAll());
  return phases.map((phase) => (
    <Card key={phase.id} padding="lg">
      <h2>
        {phase.icon} {phase.name}
      </h2>
      <QuestionList questions={chaptersOf(phase.id).flatMap((chapter) => use(loadLesson(chapter.id)).interview)} />
    </Card>
  ));
}
