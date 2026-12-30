import type { Metadata } from "next";
import Link from "next/link";
import { AddTenantForm } from "@/components/add-tenant-form";
import { Badge, Card, Empty, PageTitle } from "@/components/ui";
import { tenantStatusText, tenantTone } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { TenantListItem } from "@/lib/types";

export const metadata: Metadata = { title: "Tenants" };

const STATUSES = ["ACTIVE", "NOTICE_PERIOD", "PENDING", "CHECKED_OUT"];

export default async function TenantsPage({ searchParams }: { searchParams: Promise<{ search?: string; status?: string }> }) {
  await requireStaff();
  const { search = "", status = "" } = await searchParams;
  const query = new URLSearchParams();
  if (search.trim()) query.set("search", search.trim());
  if (STATUSES.includes(status)) query.set("status", status);

  const { tenants } = await serverGet<{ tenants: TenantListItem[] }>(`/api/tenants${query.toString() ? `?${query}` : ""}`);
  const filtered = Boolean(search.trim() || status);

  return (
    <>
      <PageTitle title="Tenants" subtitle="Everyone who has stayed or is staying with you." action={<AddTenantForm />} />

      {/* A plain form: no JavaScript needed. It reloads this page with the filters in the address. */}
      <form method="get" className="mb-4 flex flex-wrap gap-2">
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search by name or phone"
          aria-label="Search tenants"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/30"
        />
        <select
          name="status"
          defaultValue={status}
          aria-label="Filter by status"
          className="rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
        >
          <option value="">All</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {tenantStatusText[s]}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-subtle">
          Search
        </button>
        {filtered && (
          <Link href="/tenants" className="self-center text-sm font-medium text-brand underline">
            Clear
          </Link>
        )}
      </form>

      <Card className="p-0!">
        {tenants.length === 0 ? (
          <div className="px-5">
            <Empty>{filtered ? "No tenant matches your search." : "No tenants yet. Add your first tenant above."}</Empty>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Bed</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id} className="border-t border-line hover:bg-subtle">
                    <td className="px-5 py-3 font-medium">
                      <Link href={`/tenants/${t.id}`} className="text-brand underline-offset-2 hover:underline">
                        {t.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-muted">{t.phone}</td>
                    <td className="px-5 py-3">
                      <Badge tone={tenantTone[t.status]}>{tenantStatusText[t.status]}</Badge>
                    </td>
                    <td className="px-5 py-3 text-muted">{t.currentStay ? `Room ${t.currentStay.bed.room.roomNumber} · Bed ${t.currentStay.bed.label}` : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
