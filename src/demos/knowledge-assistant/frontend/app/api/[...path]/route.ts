import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { BACKEND_URL, SESSION_COOKIE } from "@/lib/backend";

/** Passes /api/... on to FastAPI and adds the token from the cookie. */
async function proxy(request: NextRequest) {
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (contentType) headers.set("content-type", contentType);
  if (token) headers.set("authorization", `Bearer ${token}`);

  const upstream = await fetch(`${BACKEND_URL}${request.nextUrl.pathname}`, {
    method: request.method,
    headers,
    body: request.method === "GET" ? undefined : await request.arrayBuffer(),
    signal: request.signal, // the user closes the tab: stop the work in the backend too
  });

  // upstream.body is a stream, so the answer still arrives word by word.
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/json",
      "cache-control": "no-cache, no-transform",
    },
  });
}

export { proxy as DELETE, proxy as GET, proxy as POST };
