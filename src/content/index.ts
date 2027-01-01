import type { Lesson } from "../types/lesson";

/** Every chapter is its own chunk: it downloads when the learner opens it. */
const loaders = import.meta.glob<{ default: Lesson }>("./chapter-*.ts");
const cache = new Map<string, Promise<Lesson>>();

/** Loads content/<chapterId>.ts. The same chapter always returns the same promise, so React's use() can read it. */
export function loadLesson(chapterId: string): Promise<Lesson> {
  let lesson = cache.get(chapterId);
  if (!lesson) {
    const loader = loaders[`./${chapterId}.ts`];
    if (!loader) throw new Error(`No content for ${chapterId}`);
    lesson = loader().then((module) => module.default);
    lesson.catch(() => cache.delete(chapterId)); // allow a retry after a network error
    cache.set(chapterId, lesson);
  }
  return lesson;
}
