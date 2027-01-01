import type { Lesson } from "../../../types/lesson";
import { CodeBlock } from "../../CodeBlock";
import { RichText } from "../../RichText";
import { DataTable } from "../../ui/DataTable";
import { Note } from "../../ui/Note";
import { StepNumber } from "../../ui/StepNumber";
import styles from "./SetupSection.module.css";

export function SetupSection({ lesson }: { lesson: Lesson }) {
  const { dependencies, commands, note } = lesson.setup;

  return (
    <>
      <h3>Packages</h3>
      <DataTable
        headers={["Package", "Why we need it"]}
        rows={dependencies.map((item) => [<code>{item.name}</code>, <RichText text={item.why} />])}
      />

      <h3>Commands</h3>
      {commands.map((item, index) => (
        <div key={item.label}>
          <p className={styles.commandLabel}>
            <StepNumber value={index + 1} /> <RichText text={item.label} />
          </p>
          <CodeBlock code={item.command} file="terminal" language="terminal" />
        </div>
      ))}

      {note && (
        <Note icon="💡">
          <RichText text={note} />
        </Note>
      )}
    </>
  );
}
