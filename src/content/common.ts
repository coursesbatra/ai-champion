import type { Lesson } from "../types/lesson";

type Prerequisite = Lesson["prerequisites"][number];

/** Prerequisites that several chapters share. */
export const uv: Prerequisite = {
  name: "uv",
  why: "Installs Python and packages. Think of it as npm + nvm for Python.",
  check: "uv --version",
  link: "https://docs.astral.sh/uv/getting-started/installation/",
};

export const llmAccess: Prerequisite = {
  name: "Access to the Claude API",
  why: "Set up in chapter 3. Every call costs a little money, so set a spending limit in the Console.",
  link: "https://platform.claude.com/",
};

export const database: Prerequisite = {
  name: "The database from chapter 6",
  why: "It must be running: `docker start knowledge-db`",
  check: "docker ps",
};
