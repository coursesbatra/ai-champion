import type { Lesson } from "../../../types/lesson";
import { RichText } from "../../RichText";
import { Checklist } from "../../ui/Checklist";
import { Lead } from "../../ui/Lead";
import { Note } from "../../ui/Note";
import styles from "./WhatIsSection.module.css";

export function WhatIsSection({ lesson }: { lesson: Lesson }) {
  const { summary, terms, problemStatement, goals } = lesson.whatIs;

  return (
    <>
      <Lead>
        <RichText text={summary} />
      </Lead>

      <h3>Key terms</h3>
      <div className={styles.terms}>
        {terms.map((item) => (
          <div key={item.term} className={styles.term}>
            <strong>{item.term}</strong>
            <span>
              <RichText text={item.meaning} />
            </span>
          </div>
        ))}
      </div>

      <h3>What you will build</h3>
      <Note variant="warning" icon="🎯">
        <RichText text={problemStatement} />
      </Note>

      <h3>What you will learn</h3>
      <Checklist items={goals} />
    </>
  );
}
