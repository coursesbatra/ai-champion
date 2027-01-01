import type { Lesson } from "../../../types/lesson";
import { CodeBlock } from "../../CodeBlock";
import { RichText } from "../../RichText";
import { ScreenshotGallery } from "../../ScreenshotGallery";
import { Note } from "../../ui/Note";
import { StepNumber } from "../../ui/StepNumber";
import styles from "./BuildSection.module.css";

export function BuildSection({ lesson }: { lesson: Lesson }) {
  return (
    <>
      {lesson.screenshots && <ScreenshotGallery images={lesson.screenshots} />}
      <ol className={styles.timeline}>
        {lesson.build.map((step, index) => (
          <li key={step.title} className={styles.step}>
            <div className={styles.head}>
              <StepNumber value={index + 1} />
              <h3>{step.title}</h3>
            </div>
            <p>
              <RichText text={step.description} />
            </p>
            {step.files?.map((file) => (
              <CodeBlock key={file.file} {...file} />
            ))}
            {step.command && <CodeBlock code={step.command} file="terminal" language="terminal" />}
            {step.expect && <CodeBlock code={step.expect} file="You should see" />}
            {step.tip && (
              <Note icon="💡">
                <RichText text={step.tip} />
              </Note>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
