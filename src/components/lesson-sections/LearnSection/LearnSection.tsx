import type { Lesson } from "../../../types/lesson";
import { CodeBlock } from "../../CodeBlock";
import { RichText } from "../../RichText";
import { Lead } from "../../ui/Lead";
import styles from "./LearnSection.module.css";

export function LearnSection({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <Lead>The ideas you need in this chapter, before you write the code.</Lead>
      <div className={styles.list}>
        {lesson.concepts.map((concept) => (
          <section key={concept.title} className={styles.concept}>
            <h3>{concept.title}</h3>
            <p>
              <RichText text={concept.text} />
            </p>
            {concept.code && <CodeBlock {...concept.code} />}
          </section>
        ))}
      </div>
    </>
  );
}
