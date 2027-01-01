import styles from "./ProgressBar.module.css";

interface ProgressBarProps {
  percent: number;
  /** Read by screen readers, e.g. "Chapter 1". */
  label: string;
  color?: string;
}

export function ProgressBar({ percent, label, color = "var(--primary)" }: ProgressBarProps) {
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={styles.fill} style={{ width: `${percent}%`, background: color }} />
    </div>
  );
}
