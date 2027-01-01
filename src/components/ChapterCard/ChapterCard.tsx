import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { Chapter } from "../../data/chapters";
import { findPhase } from "../../data/phases";
import styles from "./ChapterCard.module.css";

/** A chapter you can open, in the color of its milestone. */
export function ChapterCard({ chapter }: { chapter: Chapter }) {
  const accent = findPhase(chapter.phaseId)?.color;

  return (
    <Link to={`/learn/${chapter.id}`} className={styles.card} style={{ "--accent": accent } as CSSProperties}>
      <h3>{chapter.title}</h3>
      <p>{chapter.description}</p>
      <p>
        <b>You build:</b> {chapter.deliverable}
      </p>
    </Link>
  );
}
