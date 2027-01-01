import type { CSSProperties } from "react";
import { NavLink } from "react-router-dom";
import type { Phase } from "../../data/phases";
import { chaptersOf } from "../../data/chapters";
import { useProgress } from "../../hooks/useProgress";
import { cx } from "../../utils/cx";
import styles from "./PhaseCard.module.css";

/** A milestone you can select. Active when "/:phaseId" is open. */
export function PhaseCard({ phase }: { phase: Phase }) {
  const { percentOf } = useProgress();
  const chapters = chaptersOf(phase.id);

  return (
    <NavLink
      to={`/${phase.id}`}
      preventScrollReset
      className={({ isActive }) => cx(styles.card, isActive && styles.active)}
      style={{ "--accent": phase.color } as CSSProperties}
    >
      <span className={styles.icon} aria-hidden>
        {phase.icon}
      </span>
      <div className={styles.body}>
        <h3>{phase.name}</h3>
        <p title={phase.tagline}>{phase.tagline}</p>
        <span className={styles.label}>
          Chapters {chapters.map((chapter) => chapter.number).join("–")} · {percentOf(chapters.map((chapter) => chapter.id))}% done
        </span>
      </div>
    </NavLink>
  );
}
