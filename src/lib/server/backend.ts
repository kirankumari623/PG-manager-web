// Server-only helpers. The login token lives in an httpOnly cookie, so browser JavaScript never sees it.
export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");
export const TOKEN_COOKIE = "pg_token";

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // same 7 days as the backend login token
};

interface Options {
  method?: string;
  body?: string;
  token?: string;
  // The visitor's address, so the backend's login rate limit counts each person separately.
  clientIp?: string | null;
}

export async function backendFetch(path: string, { method = "GET", body, token, clientIp }: Options = {}) {
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (clientIp) headers["X-Forwarded-For"] = clientIp;
  return fetch(BACKEND_URL + path, { method, body: body || undefined, headers, cache: "no-store" });
}
