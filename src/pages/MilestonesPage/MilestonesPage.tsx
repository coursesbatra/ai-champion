import { Link } from "react-router-dom";
import { PageIntro } from "../../components/PageIntro";
import { Card } from "../../components/ui/Card";
import { Checklist } from "../../components/ui/Checklist";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { phases } from "../../data/phases";
import { chaptersOf } from "../../data/chapters";
import { useProgress } from "../../hooks/useProgress";
import styles from "./MilestonesPage.module.css";

const DEMONSTRATE = [
  "Build and explain a Python/FastAPI backend.",
  "Integrate an LLM and validate structured responses.",
  "Ingest documents, generate embeddings and retrieve relevant context.",
  "Build a RAG experience with source citations and basic evaluation.",
  "Create a tool-using agent and an MCP server.",
  "Deliver a React + FastAPI AI application with login and a deployed demo.",
];

export function MilestonesPage() {
  const { percentOf, chapterPercent } = useProgress();

  return (
    <>
      <PageIntro title="Your milestones" text="Mark the steps of every chapter as completed. The bars fill up here." />
      <div className={styles.grid}>
        {phases.map((phase) => {
          const chapters = chaptersOf(phase.id);
          const percent = percentOf(chapters.map((chapter) => chapter.id));
          return (
            <Card key={phase.id} className={styles.milestone}>
              <h2>
                {phase.icon} {phase.name} {percent === 100 && "✅"}
              </h2>
              <p>{phase.criteria}</p>
              <ProgressBar percent={percent} label={phase.name} color={phase.color} />
              <ul>
                {chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <Link to={`/learn/${chapter.id}`}>
                      Chapter {chapter.number}: {chapter.title}
                    </Link>{" "}
                    ({chapterPercent(chapter.id)}%)
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>

      <Card padding="lg">
        <h2>What you can show at the end</h2>
        <Checklist items={DEMONSTRATE} />
        <h2>What to learn next</h2>
        <p>
          To go deeper into AI engineering, add NumPy, Pandas, statistics, scikit-learn, PyTorch, transformer internals,
          LoRA/QLoRA, MLflow, quantization and MLOps. It is a separate track. Do not squeeze it into this course.
        </p>
        <h2>Your positioning</h2>
        <p>
          <b>AI Full Stack Engineer</b>: you can design a complete AI product, from the React experience and the backend
          APIs to retrieval, agents, security and deployment. The capstone is your proof.
        </p>
      </Card>
    </>
  );
}
