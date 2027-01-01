import styles from "./PageIntro.module.css";

export function PageIntro({ title, text }: { title: string; text: string }) {
  return (
    <header className={styles.intro}>
      <h1>{title}</h1>
      <p>{text}</p>
    </header>
  );
}
