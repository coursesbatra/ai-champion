import "server-only";

/** FastAPI's address. No NEXT_PUBLIC_ prefix, so the browser never sees it. */
export const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000";
export const SESSION_COOKIE = "session";
