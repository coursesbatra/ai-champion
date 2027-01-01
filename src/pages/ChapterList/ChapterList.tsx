import { useParams } from "react-router-dom";
import { ChapterCard } from "../../components/ChapterCard";
import { findPhase, phases } from "../../data/phases";
import { chaptersOf } from "../../data/chapters";
import { NotFoundPage } from "../NotFoundPage";
import styles from "./ChapterList.module.css";

/** Route "/" shows all chapters, one row per topic, under its name. Route "/:phaseId" shows only the row of that topic. */
export function ChapterList() {
  const { phaseId } = useParams();
  const phase = phaseId ? findPhase(phaseId) : undefined;
  if (phaseId && !phase) return <NotFoundPage />;

  return (
    <>
      <h2 className={styles.title}>2. Choose a chapter</h2>
      <div className={styles.rows}>
        {(phase ? [phase] : phases).map((topic) => (
          <section key={topic.id}>
            <h3 className={styles.topic}>{topic.name}</h3>
            {phase && (
              <p className={styles.criteria}>
                <b>Done when:</b> {topic.criteria}
              </p>
            )}
            <div className={styles.row}>
              {chaptersOf(topic.id).map((chapter) => (
                <ChapterCard key={chapter.id} chapter={chapter} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
