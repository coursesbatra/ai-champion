import type { CodeSnippet } from "../types/lesson";

const LANGUAGES: Record<string, string> = {
  py: "python",
  sql: "sql",
  json: "json",
  ts: "ts",
  tsx: "tsx",
  yml: "yaml",
  Dockerfile: "docker",
};

/**
 * Turns an eager `?raw` glob into a function: file("main.py") → the code block.
 * The lesson always shows the exact code that was tested. A wrong name throws.
 */
export function demoFiles(modules: Record<string, string>, folder: string) {
  return (name: string): CodeSnippet => {
    const code = modules[`../demos/${folder}/${name}`];
    if (code === undefined) throw new Error(`No demo file ${folder}/${name}`);
    const extension = name.split(/[./]/).pop() ?? "";
    return { file: name, language: LANGUAGES[extension] ?? "text", code };
  };
}
