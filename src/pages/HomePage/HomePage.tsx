import { Outlet } from "react-router-dom";
import { PhaseCard } from "../../components/PhaseCard";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { phases } from "../../data/phases";
import { useProgress } from "../../hooks/useProgress";
import styles from "./HomePage.module.css";

/** Step 1 (topics) on top; step 2 (chapters) renders below in <Outlet />. */
export function HomePage() {
  const { totalPercent } = useProgress();

  return (
    <>
      <div className={styles.intro}>
        <h1>Become an AI full stack engineer, not by the book but by building</h1>
        <div className={styles.progress}>
          <ProgressBar percent={totalPercent} label="Whole course" />
          <span>{totalPercent}% done</span>
        </div>
      </div>

      <h2 className={styles.title}>1. Choose a topic</h2>
      <div className={styles.grid}>
        {phases.map((phase) => (
          <PhaseCard key={phase.id} phase={phase} />
        ))}
      </div>

      <Outlet />
    </>
  );
}
