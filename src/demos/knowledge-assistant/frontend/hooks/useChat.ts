import { useRef, useState } from "react";
import { getJson, postJson, type Message } from "@/lib/api";
import { readEvents } from "@/lib/sse";

export function useChat(onSaved: () => void) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  /** Changes only the last message: the answer that is being written. */
  function updateAnswer(change: (answer: Message) => Message) {
    setMessages((all) => [...all.slice(0, -1), change(all[all.length - 1])]);
  }

  async function send(question: string) {
    setError(null);
    setStreaming(true);
    setMessages((all) => [
      ...all,
      { role: "user", content: question, sources: [] },
      { role: "assistant", content: "", sources: [] },
    ]);
    abort.current = new AbortController();

    try {
      const response = await postJson("/api/chat", { question, chat_id: chatId }, abort.current.signal);
      for await (const event of readEvents(response)) {
        if (event.name === "sources") updateAnswer((answer) => ({ ...answer, sources: event.data }));
        if (event.name === "text") updateAnswer((answer) => ({ ...answer, content: answer.content + event.data }));
        if (event.name === "error") setError(event.data);
        if (event.name === "done") {
          setChatId(event.data.chat_id);
          onSaved();
        }
      }
    } catch (problem) {
      const stopped = problem instanceof DOMException && problem.name === "AbortError";
      if (!stopped) setError(problem instanceof Error ? problem.message : "Something went wrong");
    } finally {
      setStreaming(false);
    }
  }

  async function open(id: string | null) {
    abort.current?.abort();
    setError(null);
    setChatId(id);
    setMessages(id ? await getJson<Message[]>(`/api/chats/${id}`) : []);
  }

  return { messages, chatId, streaming, error, send, open, stop: () => abort.current?.abort() };
}
