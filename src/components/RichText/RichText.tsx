import { Fragment } from "react";
import styles from "./RichText.module.css";

/** Shows text with `code` parts. Everything else stays plain text. */
export function RichText({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className={styles.code}>
        {part}
      </code>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
