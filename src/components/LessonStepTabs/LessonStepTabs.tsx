import { NavLink } from "react-router-dom";
import { cx } from "../../utils/cx";
import styles from "./LessonStepTabs.module.css";

/** Any step with an id (its URL segment), a label and an icon. Done: the learner marked it as completed. */
export interface StepTab {
  id: string;
  label: string;
  icon: string;
  done: boolean;
}

interface LessonStepTabsProps {
  sections: readonly StepTab[];
  basePath: string;
  color: string;
}

/** Sticky row of step links. Each step is its own route: `${basePath}/${stepId}`. */
export function LessonStepTabs({ sections, basePath, color }: LessonStepTabsProps) {
  const progress = Math.round((sections.filter((section) => section.done).length / sections.length) * 100);

  return (
    <nav className={styles.bar} aria-label="Steps">
      <ol className={styles.list}>
        {sections.map((section) => (
          <li key={section.id} className={styles.item}>
            <NavLink
              to={`${basePath}/${section.id}`}
              className={({ isActive }) => cx(styles.tab, isActive && styles.active, section.done && styles.done)}
            >
              <span className={styles.icon}>{section.done ? "✓" : section.icon}</span>
              {section.label}
            </NavLink>
          </li>
        ))}
      </ol>
      <div className={styles.progress} aria-label={`Progress ${progress}%`}>
        <div style={{ width: `${progress}%`, background: color }} />
      </div>
    </nav>
  );
}
