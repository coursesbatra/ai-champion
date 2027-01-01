import { RichText } from "../../RichText";
import styles from "./Checklist.module.css";

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item}>
          <RichText text={item} />
        </li>
      ))}
    </ul>
  );
}
