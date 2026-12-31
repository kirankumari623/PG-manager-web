import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, Empty, PageTitle } from "@/components/ui";
import { complaintStatusText, complaintTone, dateText, label, priorityTone } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { ComplaintCounts, ComplaintListItem, Property } from "@/lib/types";

export const metadata: Metadata = { title: "Complaints" };

const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const CATEGORIES = ["WATER", "ELECTRICITY", "CLEANING", "FOOD", "WIFI", "FURNITURE", "NOISE", "SECURITY", "OTHER"];
const PRIORITIES = ["HIGH", "MEDIUM", "LOW"];
const selectClass =
  "rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30";

export default async function ComplaintsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireStaff();
  const sp = await searchParams;
  // No status in the address means the "Open" tab. status=ALL shows everything.
  const status = sp.status === undefined ? "OPEN" : STATUSES.includes(sp.status) ? sp.status : "ALL";
  const category = CATEGORIES.includes(sp.category ?? "") ? sp.category! : "";
  const priority = PRIORITIES.includes(sp.priority ?? "") ? sp.priority! : "";
  const propertyId = sp.propertyId ?? "";

  const query = new URLSearchParams();
  if (status !== "ALL") query.set("status", status);
  if (category) query.set("category", category);
  if (priority) query.set("priority", priority);
  if (propertyId) query.set("propertyId", propertyId);

  const [{ complaints, counts }, { properties }] = await Promise.all([
    serverGet<{ complaints: ComplaintListItem[]; counts: ComplaintCounts }>(`/api/complaints${query.toString() ? `?${query}` : ""}`),
    serverGet<{ properties: Property[] }>("/api/properties"),
  ]);

  // The tab links keep the other filters.
  const tabHref = (value: string) => {
    const q = new URLSearchParams();
    q.set("status", value);
    if (category) q.set("category", category);
    if (priority) q.set("priority", priority);
    if (propertyId) q.set("propertyId", propertyId);
    return `/complaints?${q}`;
  };
  const tabs = [
    { value: "OPEN", text: "Open", count: counts.open },
    { value: "IN_PROGRESS", text: "In progress", count: counts.inProgress },
    { value: "RESOLVED", text: "Resolved", count: counts.resolved },
    { value: "CLOSED", text: "Closed", count: counts.closed },
    { value: "ALL", text: "All", count: counts.open + counts.inProgress + counts.resolved + counts.closed },
  ];

  return (
    <>
      <PageTitle title="Complaints" subtitle="Problems your tenants report. Answer them and keep track until they are fixed." />

      <nav aria-label="Complaint status" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.value}
            href={tabHref(t.value)}
            aria-current={status === t.value ? "page" : undefined}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${
              status === t.value ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            {t.text} <span className="ml-1 opacity-80">{t.count}</span>
          </Link>
        ))}
      </nav>

      <form method="get" className="mb-4 flex flex-wrap items-end gap-2">
        <input type="hidden" name="status" value={status} />
        <label className="text-sm">
          <span className="mb-1 block text-muted">Category</span>
          <select name="category" defaultValue={category} className={selectClass}>
            <option value="">All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {label(c)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Priority</span>
          <select name="priority" defaultValue={priority} className={selectClass}>
            <option value="">All</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {label(p)}
              </option>
            ))}
          </select>
        </label>
        {properties.length > 1 && (
          <label className="text-sm">
            <span className="mb-1 block text-muted">Property</span>
            <select name="propertyId" defaultValue={propertyId} className={selectClass}>
              <option value="">All</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="submit" className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-subtle">
          Apply
        </button>
      </form>

      {complaints.length === 0 ? (
        <Card>
          <Empty>{status === "OPEN" && !category && !priority && !propertyId ? "No open complaints. 🎉" : "No complaints match these filters."}</Empty>
        </Card>
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => (
            <Link key={c.id} href={`/complaints/${c.id}`} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-brand">
              <Card className="transition-colors hover:border-brand">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-semibold">{c.title}</h2>
                    <p className="mt-0.5 text-sm text-muted">
                      {c.tenant.name}
                      {c.property ? ` · ${c.property.name}` : ""}
                      {c.roomNumber ? ` · Room ${c.roomNumber}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone={priorityTone[c.priority]}>{label(c.priority)}</Badge>
                    <Badge tone={complaintTone[c.status]}>{complaintStatusText[c.status]}</Badge>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{c.description}</p>
                <p className="mt-2 text-xs text-muted">
                  {label(c.category)} · {dateText(c.createdAt)} · {c._count.comments} repl{c._count.comments === 1 ? "y" : "ies"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
