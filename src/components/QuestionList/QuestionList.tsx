import type { InterviewQuestion } from "../../types/lesson";
import { RichText } from "../RichText";
import styles from "./QuestionList.module.css";

/** Questions with a hidden answer: the learner answers first, then opens it to compare. */
export function QuestionList({ questions }: { questions: InterviewQuestion[] }) {
  return (
    <div className={styles.list}>
      {questions.map((item) => (
        <details key={item.question} className={styles.item}>
          <summary>{item.question}</summary>
          <p>
            <RichText text={item.answer} />
          </p>
        </details>
      ))}
    </div>
  );
}
