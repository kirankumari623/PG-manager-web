import { NextRequest, NextResponse } from "next/server";
import { backendFetch, cookieOptions, TOKEN_COOKIE } from "./backend";

// Logs in (or signs up) on the backend, then keeps the token in an httpOnly cookie.
// The browser only gets the user's details back, never the token.
export async function signInVia(req: NextRequest, path: "/api/auth/login" | "/api/auth/signup") {
  const body = await req.text();

  let upstream: Response;
  try {
    upstream = await backendFetch(path, { method: "POST", body, clientIp: req.headers.get("x-forwarded-for") });
  } catch {
    return NextResponse.json({ error: { message: "Cannot reach the server. Please try again in a moment." } }, { status: 502 });
  }

  const data = await upstream.json().catch(() => null);
  if (!upstream.ok || !data?.token) {
    return NextResponse.json(data ?? { error: { message: "Something went wrong" } }, { status: upstream.ok ? 502 : upstream.status });
  }

  const res = NextResponse.json({ user: data.user });
  res.cookies.set(TOKEN_COOKIE, data.token, cookieOptions);
  return res;
}
