import { useSyncExternalStore } from "react";
import { chapters } from "../data/chapters";
import { LESSON_SECTIONS, type LessonSectionId } from "../types/lesson";

const STORAGE_KEY = "ai-full-stack-completed-steps";

/** chapter id → the ids of the steps marked as completed. */
type Progress = Record<string, LessonSectionId[]>;

const listeners = new Set<() => void>();
let progress = read();

function read(): Progress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return saved && typeof saved === "object" ? (saved as Progress) : {};
  } catch {
    return {}; // broken data: start again instead of crashing
  }
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    progress = read(); // changed in another tab
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function toggleStep(chapterId: string, stepId: LessonSectionId) {
  const done = progress[chapterId] ?? [];
  const next = done.includes(stepId) ? done.filter((id) => id !== stepId) : [...done, stepId];
  progress = { ...progress, [chapterId]: next };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  listeners.forEach((listener) => listener());
}

/** The learner's completed steps, saved in this browser and shared by every component. */
export function useProgress() {
  const current = useSyncExternalStore(subscribe, () => progress);

  const isDone = (chapterId: string, stepId: LessonSectionId) => current[chapterId]?.includes(stepId) ?? false;
  const chapterPercent = (chapterId: string) => {
    const done = LESSON_SECTIONS.filter((section) => isDone(chapterId, section.id));
    return Math.round((done.length / LESSON_SECTIONS.length) * 100);
  };
  const percentOf = (chapterIds: string[]) =>
    Math.round(chapterIds.reduce((sum, id) => sum + chapterPercent(id), 0) / chapterIds.length);

  return { isDone, toggleStep, chapterPercent, percentOf, totalPercent: percentOf(chapters.map((chapter) => chapter.id)) };
}
