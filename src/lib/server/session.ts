import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Me } from "@/lib/types";
import { backendFetch, TOKEN_COOKIE } from "./backend";

// For server components: reads data from the backend using the logged-in user's cookie.
// No cookie, or an expired login, sends the visitor to the login page.
export async function serverGet<T>(path: string): Promise<T> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await backendFetch(path, { token });
  if (res.status === 401) redirect("/login?expired=1");
  if (res.status === 404) notFound();

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message ?? `Request failed (${res.status})`);
  return data as T;
}

// The logged-in user. "cache" makes several calls in one page load share a single request.
export const getMe = cache(async () => (await serverGet<{ user: Me }>("/api/auth/me")).user);

// For pages only the owner and staff may open. Tenants and platform admins go back to the dashboard.
export async function requireStaff() {
  const me = await getMe();
  if (me.role !== "OWNER" && me.role !== "STAFF") redirect("/dashboard");
  return me;
}
