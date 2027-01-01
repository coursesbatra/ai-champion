import { PageIntro } from "../../components/PageIntro";
import { Card } from "../../components/ui/Card";
import { DataTable } from "../../components/ui/DataTable";
import { Note } from "../../components/ui/Note";
import { resources, stack, studyPlan } from "../../data/resources";

export function ResourcesPage() {
  return (
    <>
      <PageIntro
        title="Learning resources"
        text="Official documentation first. Do not collect courses: build and document the project of every chapter."
      />
      <Card padding="lg">
        <h2>Documentation</h2>
        <DataTable
          headers={["Topic", "Use it in", "Link"]}
          rows={resources.map((item) => [
            <b>{item.topic}</b>,
            item.when,
            <a href={item.url} target="_blank" rel="noreferrer">
              {item.url.replace("https://", "")}
            </a>,
          ])}
        />
        <h2>The technology stack</h2>
        <DataTable
          headers={["Layer", "Choice", "Purpose"]}
          rows={stack.map((item) => [<b>{item.layer}</b>, item.choice, item.purpose])}
        />
        <h2>How to work through a chapter</h2>
        <DataTable
          headers={["Activity", "Share of your time", "What to do"]}
          rows={studyPlan.map((item) => [<b>{item.activity}</b>, item.share, item.what])}
        />
        <Note icon="⏱️">Short on time? Do the "Build it" step first and come back for the rest later.</Note>
      </Card>
    </>
  );
}
