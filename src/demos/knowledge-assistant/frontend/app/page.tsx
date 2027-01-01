"use client";

import { useCallback, useEffect, useState } from "react";
import { Chat } from "@/components/Chat";
import { Documents } from "@/components/Documents";
import { Login } from "@/components/Login";
import { getJson, request, type Me } from "@/lib/api";

export default function Home() {
  // undefined = still checking, null = logged out
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [tab, setTab] = useState<"chat" | "documents">("chat");

  const loadMe = useCallback(() => {
    getJson<Me>("/api/me").then(setMe, () => setMe(null));
  }, []);
  useEffect(loadMe, [loadMe]);

  if (me === undefined) return <p className="p-6">Loading…</p>;
  if (me === null) return <Login onLogin={loadMe} />;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="mb-6 flex items-center gap-4">
        <h1 className="flex-1 text-xl font-bold">Knowledge Assistant</h1>
        <button onClick={() => setTab("chat")} aria-pressed={tab === "chat"} className="aria-pressed:font-bold">Chat</button>
        <button onClick={() => setTab("documents")} aria-pressed={tab === "documents"} className="aria-pressed:font-bold">
          Documents
        </button>
        <button onClick={() => request("/session", { method: "DELETE" }).then(() => setMe(null))}>Log out ({me.email})</button>
      </header>
      {tab === "chat" ? <Chat /> : <Documents isAdmin={me.is_admin} />}
    </main>
  );
}
