import type { Metadata } from "next";
import Link from "next/link";
import { AddChargeForm, type StayOption } from "@/components/add-charge-form";
import { EmailBillsForm } from "@/components/email-bills-form";
import { GenerateRentForm } from "@/components/generate-rent-form";
import { Badge, Card, Empty, PageTitle } from "@/components/ui";
import { billBadge, billTitle, currentMonthInput, dateText, inr, monthText } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { Bill, Property, Stay } from "@/lib/types";

export const metadata: Metadata = { title: "Bills" };

const STATUS_OPTIONS = [
  { value: "UNPAID", label: "Unpaid" },
  { value: "PARTIAL", label: "Part paid" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "PAID", label: "Paid" },
  { value: "CANCELLED", label: "Cancelled" },
];
const TYPE_OPTIONS = [
  { value: "RENT", label: "Rent" },
  { value: "ELECTRICITY", label: "Electricity" },
  { value: "LATE_FEE", label: "Late fee" },
  { value: "OTHER", label: "Other" },
];

const selectClass =
  "rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30";

export default async function BillsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireStaff();
  const isOwner = me.role === "OWNER";
  const sp = await searchParams;

  // No month in the address means "this month". An empty month means "all months".
  const month = sp.month === undefined ? currentMonthInput() : sp.month;
  const status = STATUS_OPTIONS.some((s) => s.value === sp.status) ? sp.status! : "";
  const type = TYPE_OPTIONS.some((t) => t.value === sp.type) ? sp.type! : "";
  const propertyId = sp.propertyId ?? "";

  const query = new URLSearchParams();
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) query.set("month", month);
  if (status === "OVERDUE") query.set("overdue", "true");
  else if (status) query.set("status", status);
  if (type) query.set("type", type);
  if (propertyId) query.set("propertyId", propertyId);

  const [{ bills }, { properties }, activeStays] = await Promise.all([
    serverGet<{ bills: Bill[] }>(`/api/bills${query.toString() ? `?${query}` : ""}`),
    serverGet<{ properties: Property[] }>("/api/properties"),
    isOwner ? serverGet<{ stays: Stay[] }>("/api/stays?active=true") : Promise.resolve({ stays: [] as Stay[] }),
  ]);

  const stayOptions: StayOption[] = activeStays.stays.map((s) => ({
    id: s.id,
    tenantName: s.tenant?.name ?? "Tenant",
    roomNumber: s.bed.room.roomNumber,
    bedLabel: s.bed.label,
  }));

  const counted = bills.filter((b) => b.status !== "CANCELLED");
  const billed = counted.reduce((sum, b) => sum + Number(b.amount), 0);
  const paid = counted.reduce((sum, b) => sum + Number(b.paidAmount), 0);
  const due = counted.reduce((sum, b) => sum + Number(b.balance), 0);
  const filtered = Boolean(status || type || propertyId || month !== currentMonthInput());

  return (
    <>
      <PageTitle title="Bills" subtitle={month ? monthText(month) : "All months"} />

      <div className="mb-4 flex flex-wrap gap-2">
        {isOwner && <GenerateRentForm />}
        {isOwner && <AddChargeForm stays={stayOptions} />}
        <EmailBillsForm />
      </div>

      {/* A plain form: it reloads this page with the filters in the address. */}
      <form method="get" className="mb-4 flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="mb-1 block text-muted">Month</span>
          <input type="month" name="month" defaultValue={month} className={selectClass} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Status</span>
          <select name="status" defaultValue={status} className={selectClass}>
            <option value="">All</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Type</span>
          <select name="type" defaultValue={type} className={selectClass}>
            <option value="">All</option>
            {TYPE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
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
        {filtered && (
          <Link href="/bills" className="pb-2.5 text-sm font-medium text-brand underline">
            Reset
          </Link>
        )}
      </form>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Card className="p-4!">
          <p className="text-sm text-muted">Billed</p>
          <p className="text-lg font-semibold sm:text-xl">{inr(billed)}</p>
        </Card>
        <Card className="p-4!">
          <p className="text-sm text-muted">Received</p>
          <p className="text-lg font-semibold text-ok sm:text-xl">{inr(paid)}</p>
        </Card>
        <Card className="p-4!">
          <p className="text-sm text-muted">Still due</p>
          <p className={`text-lg font-semibold sm:text-xl ${due > 0 ? "text-bad" : ""}`}>{inr(due)}</p>
        </Card>
      </div>

      <Card className="p-0!">
        {bills.length === 0 ? (
          <div className="px-5">
            <Empty>{filtered ? "No bills match these filters." : "No bills this month yet. Use \"Generate rent\" to create them."}</Empty>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Tenant</th>
                  <th className="px-3 py-3 font-medium">Bill</th>
                  <th className="px-3 py-3 font-medium">Room</th>
                  <th className="px-3 py-3 font-medium">Due</th>
                  <th className="px-3 py-3 text-right font-medium">Amount</th>
                  <th className="px-3 py-3 text-right font-medium">Balance</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => {
                  const badge = billBadge(b);
                  return (
                    <tr key={b.id} className="border-t border-line hover:bg-subtle">
                      <td className="px-5 py-3 font-medium">
                        <Link href={`/bills/${b.id}`} className="text-brand underline-offset-2 hover:underline">
                          {b.tenant.name}
                        </Link>
                      </td>
                      <td className="px-3 py-3">{billTitle(b)}</td>
                      <td className="px-3 py-3 text-muted">{b.stay.bed.room.roomNumber}</td>
                      <td className="px-3 py-3 text-muted">{dateText(b.dueDate)}</td>
                      <td className="px-3 py-3 text-right">{inr(b.amount)}</td>
                      <td className="px-3 py-3 text-right font-medium">{inr(b.balance)}</td>
                      <td className="px-5 py-3">
                        <Badge tone={badge.tone}>{badge.text}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
