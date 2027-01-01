"use client";

import { useCallback, useEffect, useState } from "react";
import { useChat } from "@/hooks/useChat";
import { getJson, type Chat as ChatInfo, type Message } from "@/lib/api";

function Answer({ message }: { message: Message }) {
  // Show only the sources that the answer really cites, like [1].
  const cited = message.sources
    .map((source, index) => ({ ...source, number: index + 1 }))
    .filter((source) => message.content.includes(`[${source.number}]`));

  return (
    <div className="rounded-xl border p-4">
      {/* Plain text on purpose: model output is never inserted as HTML */}
      <p className="whitespace-pre-wrap">{message.content || "Thinking…"}</p>
      {cited.map((source) => (
        <details key={source.id} className="mt-2 text-sm">
          <summary className="cursor-pointer text-indigo-600">
            [{source.number}] {source.title}, page {source.page}
          </summary>
          <blockquote className="mt-1 border-l-4 pl-3 opacity-80">{source.content}</blockquote>
        </details>
      ))}
    </div>
  );
}

export function Chat() {
  const [chats, setChats] = useState<ChatInfo[]>([]);
  const loadChats = useCallback(() => {
    getJson<ChatInfo[]>("/api/chats").then(setChats, () => setChats([]));
  }, []);
  const { messages, chatId, streaming, error, send, open, stop } = useChat(loadChats);

  useEffect(loadChats, [loadChats]);

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <nav aria-label="Chat history" className="flex flex-col gap-1">
        <button onClick={() => open(null)} className="rounded border p-2 font-semibold">+ New chat</button>
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => open(chat.id)}
            aria-current={chat.id === chatId}
            className="truncate rounded p-2 text-left aria-[current=true]:bg-indigo-100 aria-[current=true]:text-indigo-900"
          >
            {chat.title}
          </button>
        ))}
      </nav>

      <section className="flex flex-col gap-4">
        <div aria-live="polite" aria-busy={streaming} className="flex flex-col gap-4">
          {messages.length === 0 && <p className="opacity-70">Ask something, for example: How many days of leave do I get?</p>}
          {messages.map((message, index) =>
            message.role === "user" ? (
              <p key={index} className="self-end rounded-xl bg-indigo-600 px-4 py-2 text-white">{message.content}</p>
            ) : (
              <Answer key={index} message={message} />
            ),
          )}
        </div>
        {error && <p role="alert" className="text-red-600">{error}</p>}

        <form
          action={(form) => {
            const question = String(form.get("question")).trim();
            if (question && !streaming) void send(question);
          }}
          className="flex gap-2"
        >
          <input name="question" aria-label="Your question" required maxLength={2000} className="flex-1 rounded border p-2" />
          {streaming ? (
            <button type="button" onClick={stop} className="rounded border px-4">Stop</button>
          ) : (
            <button className="rounded bg-indigo-600 px-4 font-semibold text-white">Ask</button>
          )}
        </form>
      </section>
    </div>
  );
}
