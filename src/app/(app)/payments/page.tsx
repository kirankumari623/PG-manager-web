import type { Metadata } from "next";
import Link from "next/link";
import { Card, Empty, PageTitle } from "@/components/ui";
import { billTitle, currentMonthInput, dateText, inr, label, monthBounds, monthText } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { PaymentRow } from "@/lib/types";

export const metadata: Metadata = { title: "Payments" };

const METHODS = ["CASH", "UPI", "BANK_TRANSFER", "CARD", "CHEQUE", "OTHER"];
const selectClass =
  "rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireStaff();
  const sp = await searchParams;
  // No month in the address means "this month". An empty month means "all months".
  const month = sp.month === undefined ? currentMonthInput() : sp.month;
  const method = METHODS.includes(sp.method ?? "") ? sp.method! : "";

  const query = new URLSearchParams();
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    const { from, to } = monthBounds(month);
    query.set("from", from);
    query.set("to", to);
  }
  if (method) query.set("method", method);

  const { payments, total } = await serverGet<{ payments: PaymentRow[]; total: string }>(`/api/payments${query.toString() ? `?${query}` : ""}`);
  const filtered = Boolean(method || month !== currentMonthInput());

  return (
    <>
      <PageTitle title="Payments" subtitle={month ? monthText(month) : "All months"} />

      <form method="get" className="mb-4 flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="mb-1 block text-muted">Month</span>
          <input type="month" name="month" defaultValue={month} className={selectClass} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Paid by</span>
          <select name="method" defaultValue={method} className={selectClass}>
            <option value="">All</option>
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {label(m)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-subtle">
          Apply
        </button>
        {filtered && (
          <Link href="/payments" className="pb-2.5 text-sm font-medium text-brand underline">
            Reset
          </Link>
        )}
      </form>

      <Card className="mb-4 p-4!">
        <p className="text-sm text-muted">
          Received ({payments.length} payment{payments.length === 1 ? "" : "s"})
        </p>
        <p className="text-2xl font-semibold text-ok">{inr(total)}</p>
      </Card>

      <Card className="p-0!">
        {payments.length === 0 ? (
          <div className="px-5">
            <Empty>No payments found.</Empty>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Receipt</th>
                  <th className="px-3 py-3 font-medium">Date</th>
                  <th className="px-3 py-3 font-medium">Tenant</th>
                  <th className="px-3 py-3 font-medium">For</th>
                  <th className="px-3 py-3 font-medium">Paid by</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-line hover:bg-subtle">
                    <td className="px-5 py-3 font-medium">
                      <Link href={`/payments/${p.id}`} className="text-brand underline-offset-2 hover:underline">
                        {p.receiptNumber}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-muted">{dateText(p.paidAt)}</td>
                    <td className="px-3 py-3">{p.tenant.name}</td>
                    <td className="px-3 py-3 text-muted">{billTitle(p.bill)}</td>
                    <td className="px-3 py-3 text-muted">
                      {label(p.method)}
                      {p.reference ? ` · ${p.reference}` : ""}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold">{inr(p.amount)}</td>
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
