export interface Skill {
  /** From the front matter. Also the folder name in the learner's project and the slash command. */
  name: string;
  description: string;
  /** The first heading. */
  title: string;
  /** The full SKILL.md. */
  content: string;
}

/** chapter-XX/<name>/SKILL.md, one per chapter: downloads only when the AI Agent step of that chapter opens. */
const files = import.meta.glob<string>("./chapter-*/*/SKILL.md", { query: "?raw", import: "default" });
const cache = new Map<string, Promise<Skill>>();

function parseSkill(content: string): Skill {
  const field = (pattern: RegExp) => {
    const value = content.match(pattern)?.[1];
    if (!value) throw new Error(`SKILL.md without ${pattern}`);
    return value.trim();
  };
  return {
    name: field(/^name: (.+)$/m),
    description: field(/^description: "(.+)"\s*$/m),
    title: field(/^# (.+)$/m),
    content,
  };
}

/** The skill for the project of a chapter. The same chapter always returns the same promise, so React's use() can read it. */
export function loadSkill(chapterId: string): Promise<Skill> {
  let skill = cache.get(chapterId);
  if (!skill) {
    const path = Object.keys(files).find((file) => file.startsWith(`./${chapterId}/`));
    if (!path) throw new Error(`No skill for ${chapterId}`);
    skill = files[path]().then(parseSkill);
    skill.catch(() => cache.delete(chapterId)); // allow a retry after a network error
    cache.set(chapterId, skill);
  }
  return skill;
}
