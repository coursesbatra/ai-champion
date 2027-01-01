import type { Lesson } from "../../../types/lesson";
import { FlowAnimation } from "../../FlowAnimation";
import { RichText } from "../../RichText";
import { Lead } from "../../ui/Lead";

export function FlowSection({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <Lead>
        <RichText text={lesson.flow.intro} />
      </Lead>
      <FlowAnimation nodes={lesson.flow.nodes} flows={lesson.flow.flows} />
    </>
  );
}
