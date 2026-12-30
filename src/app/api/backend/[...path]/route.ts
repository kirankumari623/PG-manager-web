import { NextRequest, NextResponse } from "next/server";
import { backendFetch, TOKEN_COOKIE } from "@/lib/server/backend";

// Passes browser requests on to the backend and adds the login token from the cookie.
// Example: the browser calls /api/backend/auth/change-password -> backend /api/auth/change-password.
const BLOCKED = ["auth/login", "auth/signup", "internal"]; // login has its own route; internal is for timers only

async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const joined = path.join("/");
  if (BLOCKED.some((p) => joined === p || joined.startsWith(p + "/"))) {
    return NextResponse.json({ error: { message: "Not found" } }, { status: 404 });
  }

  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  const hasBody = req.method !== "GET" && req.method !== "HEAD";

  let upstream: Response;
  try {
    upstream = await backendFetch(`/api/${joined}${req.nextUrl.search}`, {
      method: req.method,
      body: hasBody ? await req.text() : undefined,
      token,
      clientIp: req.headers.get("x-forwarded-for"),
    });
  } catch {
    return NextResponse.json({ error: { message: "Cannot reach the server. Please try again in a moment." } }, { status: 502 });
  }

  const headers = new Headers();
  for (const name of ["content-type", "content-disposition"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  const body = upstream.status === 204 ? null : await upstream.arrayBuffer();
  return new NextResponse(body, { status: upstream.status, headers });
}

export { handler as GET, handler as POST, handler as PATCH, handler as PUT, handler as DELETE };
