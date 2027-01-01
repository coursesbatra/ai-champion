import { Link, useLocation } from "react-router-dom";
import { findPhase } from "../../data/phases";
import { cx } from "../../utils/cx";
import styles from "./MainNav.module.css";

const ITEMS = [
  { to: "/", icon: "🗺️", label: "Roadmap" },
  { to: "/capstone", icon: "🏢", label: "Capstone" },
  { to: "/interview", icon: "🎤", label: "Interview" },
  { to: "/milestones", icon: "✅", label: "Milestones" },
  { to: "/resources", icon: "🔗", label: "Resources" },
];

/** The menu bar under the header, on every page. "Roadmap" covers the milestones (/rag) and the lessons (/learn/…). */
export function MainNav() {
  const section = useLocation().pathname.split("/")[1];
  const activePath = !section || section === "learn" || findPhase(section) ? "/" : `/${section}`;

  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.list}>
        {ITEMS.map(({ to, icon, label }) => {
          const active = to === activePath;
          return (
            <li key={to}>
              <Link to={to} className={cx(styles.link, active && styles.active)} aria-current={active ? "page" : undefined}>
                <span aria-hidden>{icon}</span> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
