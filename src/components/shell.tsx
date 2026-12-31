"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui";
import type { Plan, Role } from "@/lib/types";

interface Props {
  user: { name: string; role: Role; orgName: string | null };
  plan: Plan | null;
  children: ReactNode;
}

const everyone = [{ href: "/dashboard", label: "Dashboard" }];
const staffPages = [
  { href: "/properties", label: "Properties" },
  { href: "/tenants", label: "Tenants" },
  { href: "/bills", label: "Bills" },
  { href: "/payments", label: "Payments" },
  { href: "/complaints", label: "Complaints" },
  { href: "/announcements", label: "Announcements" },
  { href: "/enquiries", label: "Enquiries" },
];
const account = [{ href: "/account", label: "Account" }];
// Shown greyed out so the plan is visible; they get real pages in the next rounds.
const soon: string[] = [];

const roleText: Record<Role, string> = { PLATFORM_ADMIN: "Platform admin", OWNER: "Owner", STAFF: "Staff", TENANT: "Tenant" };

export function Shell({ user, plan, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const showSoon = user.role === "OWNER" || user.role === "STAFF";
  const ready = [...everyone, ...(showSoon ? staffPages : []), ...account];

  async function logout() {
    setLeaving(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/login");
    router.refresh();
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const linkClass = (href: string) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
      isActive(href) ? "bg-brand-soft text-brand" : "text-muted hover:bg-subtle hover:text-ink"
    }`;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr] print:block">
      {/* Sidebar on wide screens, top bar on phones */}
      <aside className="border-b border-line bg-surface print:hidden md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:flex-col md:items-stretch md:gap-5 md:py-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-xs font-bold text-brand-ink">PG</span>
            <span className="font-semibold tracking-tight">PG Manager</span>
          </Link>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>

        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {ready.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          {showSoon &&
            soon.map((label) => (
              <span key={label} aria-disabled="true" className="flex cursor-not-allowed items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-muted/60">
                {label}
                <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] uppercase tracking-wide">Soon</span>
              </span>
            ))}
        </nav>

        <div className="hidden px-4 pb-5 pt-6 md:absolute md:bottom-0 md:block md:w-[15rem]">
          <div className="mb-3">
            <ThemeToggle />
          </div>
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted">
            {roleText[user.role]}
            {user.orgName ? ` · ${user.orgName}` : ""}
          </p>
          <button
            type="button"
            onClick={logout}
            disabled={leaving}
            className="mt-3 text-sm font-medium text-brand underline disabled:opacity-60"
          >
            {leaving ? "Logging out..." : "Log out"}
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 print:hidden md:hidden">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted">{roleText[user.role]}</p>
          </div>
          <button type="button" onClick={logout} disabled={leaving} className="text-sm font-medium text-brand underline disabled:opacity-60">
            {leaving ? "Logging out..." : "Log out"}
          </button>
        </header>

        {plan && (user.role === "OWNER" || user.role === "STAFF") && <PlanBanner plan={plan} isOwner={user.role === "OWNER"} />}

        <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}

function PlanBanner({ plan, isOwner }: { plan: Plan; isOwner: boolean }) {
  if (plan.status === "EXPIRED") {
    return (
      <div role="alert" className="print:hidden border-b border-bad/40 bg-bad-soft px-4 py-2.5 text-sm text-bad md:px-8">
        <strong>Your free trial has ended.</strong> You can still view your data, but changes are paused.{" "}
        {isOwner ? "See the Account page to renew." : "Ask the owner to renew."}
      </div>
    );
  }
  if (plan.status === "TRIALING" && plan.daysLeft <= 7) {
    return (
      <div className="print:hidden border-b border-warn/40 bg-warn-soft px-4 py-2.5 text-sm text-warn md:px-8">
        <Badge tone="warn">Free trial</Badge> <span className="ml-1">{plan.daysLeft} day{plan.daysLeft === 1 ? "" : "s"} left.</span>
      </div>
    );
  }
  return null;
}
