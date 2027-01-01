export interface Source {
  id: number;
  title: string;
  page: number;
  content: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  sources: Source[];
}

export interface Chat {
  id: string;
  title: string;
}

export interface CompanyDocument {
  id: string;
  title: string;
  allowed_roles: string[];
}

export interface Me {
  email: string;
  is_admin: boolean;
}

/** fetch + one place for errors. `detail` is the message FastAPI sends. */
export async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(path, init);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.detail === "string" ? body.detail : "Something went wrong. Please try again.");
  }
  return response;
}

export async function getJson<T>(path: string): Promise<T> {
  return (await request(path)).json();
}

export function postJson(path: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  return request(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
}
