import type { Source } from "./api";

export type ChatEvent =
  | { name: "sources"; data: Source[] }
  | { name: "text"; data: string }
  | { name: "error"; data: string }
  | { name: "done"; data: { chat_id: string } };

/**
 * Reads Server-Sent Events from a fetch response. (EventSource can only send GET requests.)
 * A network packet can end in the middle of an event, so we keep the rest in a buffer.
 */
export async function* readEvents(response: Response): AsyncGenerator<ChatEvent> {
  if (!response.body) return;
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;

    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const [nameLine, dataLine] = part.split("\n");
      yield {
        name: nameLine.slice("event: ".length),
        data: JSON.parse(dataLine.slice("data: ".length)),
      } as ChatEvent;
    }
  }
}
