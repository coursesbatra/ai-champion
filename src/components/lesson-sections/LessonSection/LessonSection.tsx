import type { ComponentType } from "react";
import type { Chapter } from "../../../data/chapters";
import type { Lesson, LessonSectionId } from "../../../types/lesson";
import { AgentSection } from "../AgentSection";
import { BuildSection } from "../BuildSection";
import { FlowSection } from "../FlowSection";
import { LearnSection } from "../LearnSection";
import { PrerequisitesSection } from "../PrerequisitesSection";
import { SetupSection } from "../SetupSection";
import { WhatIsSection } from "../WhatIsSection";

interface SectionProps {
  lesson: Lesson;
  chapter: Chapter;
}

const SECTIONS: Record<LessonSectionId, ComponentType<SectionProps>> = {
  what: WhatIsSection,
  prerequisites: PrerequisitesSection,
  setup: SetupSection,
  learn: LearnSection,
  build: BuildSection,
  flow: FlowSection,
  agent: AgentSection,
};

export function LessonSection({ id, ...props }: SectionProps & { id: LessonSectionId }) {
  const Section = SECTIONS[id];
  return <Section {...props} />;
}
