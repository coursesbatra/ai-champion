"use client";

import { useCallback, useEffect, useState } from "react";
import { getJson, request, type CompanyDocument } from "@/lib/api";

export function Documents({ isAdmin }: { isAdmin: boolean }) {
  const [documents, setDocuments] = useState<CompanyDocument[]>([]);
  const [status, setStatus] = useState("");

  const load = useCallback(() => {
    getJson<CompanyDocument[]>("/api/documents").then(setDocuments, (problem: Error) => setStatus(problem.message));
  }, []);
  useEffect(load, [load]);

  async function run(busy: string, action: () => Promise<unknown>) {
    setStatus(busy);
    try {
      await action();
      setStatus("");
      load();
    } catch (problem) {
      setStatus(problem instanceof Error ? problem.message : "Something went wrong");
    }
  }

  return (
    <section className="flex flex-col gap-4">
      {/* Hiding the form is only for comfort. FastAPI checks the admin role again. */}
      {isAdmin && (
        <form
          action={(form) => run("Reading the PDF…", () => request("/api/documents/upload", { method: "POST", body: form }))}
          className="flex flex-wrap items-end gap-3 rounded-xl border p-4"
        >
          <label className="flex flex-col gap-1">
            PDF
            <input name="file" type="file" accept="application/pdf" required />
          </label>
          <label className="flex flex-col gap-1">
            Who can read it?
            <select name="role" className="rounded border p-2">
              <option value="employee">All employees</option>
              <option value="hr">HR only</option>
            </select>
          </label>
          <button className="rounded bg-indigo-600 px-4 py-2 font-semibold text-white">Upload</button>
        </form>
      )}
      <p role="status">{status}</p>
      <ul className="divide-y rounded-xl border">
        {documents.map((document) => (
          <li key={document.id} className="flex items-center gap-3 p-3">
            <span className="flex-1">{document.title}</span>
            <small>{document.allowed_roles.join(", ")}</small>
            {isAdmin && (
              <button
                className="text-red-600"
                onClick={() => {
                  if (confirm(`Delete "${document.title}"?`))
                    void run("Deleting…", () => request(`/api/documents/${document.id}`, { method: "DELETE" }));
                }}
              >
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
