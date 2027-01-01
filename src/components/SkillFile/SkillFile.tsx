import { useState } from "react";
import { AI_TOOLS } from "../../data/aiTools";
import { useAiTool } from "../../hooks/useAiTool";
import type { Skill } from "../../skills";
import { CodeBlock } from "../CodeBlock";
import { Button } from "../ui/Button";
import styles from "./SkillFile.module.css";

const MODES = [
  { id: "demo", label: "▶ Demo", result: "builds the whole project, runs it, checks it and explains the code to you" },
  {
    id: "practise",
    label: "✍️ Practise",
    result: "becomes your coach: one small task at a time, hints before solutions, and a review of the code you write",
  },
] as const;

interface SkillFileProps {
  skill: Skill;
  /** The learner's project folder. New: create it. Otherwise it exists from the chapter before. */
  folder: { name: string; isNew: boolean };
}

/** The SKILL file of a project: choose the AI tool and the mode, then follow the steps and copy the file. */
export function SkillFile({ skill, folder }: SkillFileProps) {
  const { tool, setTool } = useAiTool();
  const [mode, setMode] = useState<(typeof MODES)[number]>(MODES[0]);
  const filePath = `${tool.configFolder}/skills/${skill.name}/SKILL.md`;

  return (
    <div className={styles.skill}>
      <div className={styles.tools} role="group" aria-label="AI coding tool">
        {AI_TOOLS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            aria-pressed={item.id === tool.id}
            variant={item.id === tool.id ? "primary" : "secondary"}
            onClick={() => setTool(item)}
          >
            {item.name}
          </Button>
        ))}
      </div>

      <span className={styles.label}>{tool.name} skill</span>
      <h3 className={styles.name}>/{skill.name}</h3>
      <p className={styles.description}>{skill.description}</p>

      <div className={styles.modes} role="group" aria-label="Mode">
        {MODES.map((item) => (
          <Button
            key={item.id}
            aria-pressed={item.id === mode.id}
            variant={item.id === mode.id ? "primary" : "secondary"}
            onClick={() => setMode(item)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <ol className={styles.steps}>
        <li>
          {folder.isNew ? "Create the folder" : "Open your folder"} <code>{folder.name}</code>, and copy the file below into{" "}
          <code>{filePath}</code> inside it.
        </li>
        <li>
          {tool.openStep} and type{" "}
          <code>
            /{skill.name} {mode.id}
          </code>
          .
        </li>
        <li>
          {tool.shortName} {mode.result}.
        </li>
      </ol>

      <CodeBlock code={skill.content} file={filePath} language="markdown" />
    </div>
  );
}
