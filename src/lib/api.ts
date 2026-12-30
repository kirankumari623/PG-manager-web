// For client components: calls the backend through this site's own /api/backend route
// (it adds the login cookie for you), so there is nothing to configure in the browser.
export class ApiError extends Error {
  constructor(message: string, public status: number, public fieldErrors: Record<string, string[]> = {}) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, options: { method?: string; body?: unknown; keepSession?: boolean } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/backend${path}`, {
      method: options.method ?? (options.body ? "POST" : "GET"),
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check your internet and try again.", 0);
  }

  // A 401 normally means the login expired. A few calls (wrong current password) also use 401 and must not log you out.
  if (res.status === 401 && !options.keepSession) {
    window.location.href = "/login?expired=1";
    throw new ApiError("Your login has expired.", 401);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.error?.message ?? "Something went wrong", res.status, data?.error?.details ?? {});
  }
  return data as T;
}

// Used by the login and signup forms (they talk to this site's own routes, which set the cookie).
export async function postAuth(path: "/api/auth/login" | "/api/auth/signup", body: unknown) {
  let res: Response;
  try {
    res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new ApiError("Cannot reach the server. Check your internet and try again.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error?.message ?? "Something went wrong", res.status, data?.error?.details ?? {});
  return data as { user: { role: string } };
}
