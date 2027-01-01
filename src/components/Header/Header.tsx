import { Link } from "react-router-dom";
import { ThemeToggle } from "../ThemeToggle";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label="AI Champion">
        <span className={styles.logo} aria-hidden>
          🧠
        </span>
        <span className={styles.brandName}>AI Champion</span>
      </Link>
      <div className={styles.actions}>
        <ThemeToggle />
      </div>
    </header>
  );
}
