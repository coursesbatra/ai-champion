import { demoFiles } from "./demoFiles";

/** The capstone. Chapters 6 to 12 each add files to this one project. */
const modules = import.meta.glob<string>("../demos/knowledge-assistant/**/*", {
  query: "?raw",
  import: "default",
  eager: true,
  exhaustive: true, // also files that start with a dot
});

export const capstoneFile = demoFiles(modules, "knowledge-assistant");
