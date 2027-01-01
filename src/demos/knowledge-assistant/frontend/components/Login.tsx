"use client";

import { useState } from "react";
import { postJson } from "@/lib/api";

export function Login({ onLogin }: { onLogin: () => void }) {
  const [error, setError] = useState<string | null>(null);

  async function submit(form: FormData) {
    setError(null);
    try {
      await postJson("/session", { email: form.get("email"), password: form.get("password") });
      onLogin();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not log in");
    }
  }

  return (
    <form action={submit} className="mx-auto mt-24 flex max-w-sm flex-col gap-3 rounded-xl border p-6">
      <h1 className="text-xl font-bold">Company Knowledge Assistant</h1>
      <label className="flex flex-col gap-1">
        Email
        <input name="email" type="email" autoComplete="username" required className="rounded border p-2" />
      </label>
      <label className="flex flex-col gap-1">
        Password
        <input name="password" type="password" autoComplete="current-password" required className="rounded border p-2" />
      </label>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button className="rounded bg-indigo-600 p-2 font-semibold text-white">Log in</button>
    </form>
  );
}
