import { Link } from "react-router-dom";
import { CodeBlock } from "../../components/CodeBlock";
import { PageIntro } from "../../components/PageIntro";
import { Card } from "../../components/ui/Card";
import { Checklist } from "../../components/ui/Checklist";
import { DataTable } from "../../components/ui/DataTable";
import { Note } from "../../components/ui/Note";
import { endpoints, features, qualityChecklist, structure } from "../../data/capstone";
import { findChapter } from "../../data/chapters";

const chapterLink = (chapterId: string) => <Link to={`/learn/${chapterId}`}>Chapter {findChapter(chapterId)?.number}</Link>;

export function CapstonePage() {
  return (
    <>
      <PageIntro
        title="Capstone: Enterprise AI Knowledge Assistant"
        text="You do not start this project in the last chapter. You build it piece by piece from chapter 6 on, and in chapter 12 you deploy it."
      />
      <Card padding="lg">
        <Note variant="warning" icon="🎯">
          A company has thousands of employees and hundreds of internal documents about leave, benefits, IT security,
          onboarding and technical processes. Employees ask questions in natural language and get grounded answers, only
          from documents they are allowed to read.
        </Note>
        <h2>Core features</h2>
        <DataTable
          headers={["Feature", "Engineering concept", "Built in"]}
          rows={features.map((item) => [<b>{item.name}</b>, item.concept, chapterLink(item.chapterId)])}
        />
        <h2>Folder structure</h2>
        <CodeBlock code={structure} file="knowledge-assistant/" fullHeight />
        <h2>API endpoints</h2>
        <DataTable
          headers={["Method", "Endpoint", "Purpose", "Who"]}
          rows={endpoints.map((item) => [<b>{item.method}</b>, <code>{item.path}</code>, item.purpose, item.who])}
        />
        <h2>Enterprise quality checklist</h2>
        <Checklist items={qualityChecklist} />
        <Note icon="🔐">Never rely on frontend filtering alone to protect documents.</Note>
      </Card>
    </>
  );
}
