import { cookies } from "next/headers";
import { BACKEND_URL, SESSION_COOKIE } from "@/lib/backend";

/** Log in: swaps the password for a token and hides the token in an httpOnly cookie. */
export async function POST(request: Request) {
  const { email, password } = await request.json();
  const response = await fetch(`${BACKEND_URL}/api/login`, {
    method: "POST",
    body: new URLSearchParams({ username: String(email), password: String(password) }),
  });
  if (!response.ok) return Response.json({ detail: "Wrong email or password" }, { status: response.status });

  const { access_token } = await response.json();
  (await cookies()).set(SESSION_COOKIE, access_token, {
    httpOnly: true, // JavaScript (and so an XSS attack) cannot read it
    sameSite: "strict", // other websites cannot send it
    secure: process.env.COOKIE_SECURE !== "false",
    maxAge: 8 * 60 * 60,
    path: "/",
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
