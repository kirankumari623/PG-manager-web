import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { getMe } from "@/lib/server/session";

// Every page inside (app) needs a login. getMe sends visitors without one to /login.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const me = await getMe();
  return (
    <Shell user={{ name: me.name, role: me.role, orgName: me.organization?.name ?? null }} plan={me.subscription}>
      {children}
    </Shell>
  );
}
