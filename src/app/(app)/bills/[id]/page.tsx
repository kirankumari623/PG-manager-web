import type { Metadata } from "next";
import Link from "next/link";
import { BillActions } from "@/components/bill-actions";
import { RecordPaymentForm } from "@/components/record-payment-form";
import { Badge, Card, PageTitle } from "@/components/ui";
import { billBadge, billTitle, dateText, inr, label } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { BillDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Bill" };

export default async function BillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireStaff();
  const { bill } = await serverGet<{ bill: BillDetail }>(`/api/bills/${id}`);
  const badge = billBadge(bill);
  const open = bill.status === "UNPAID" || bill.status === "PARTIAL";

  return (
    <>
      <Link href="/bills" className="mb-3 inline-block text-sm font-medium text-brand underline">
        ← All bills
      </Link>
      <PageTitle title={billTitle(bill)} subtitle={bill.tenant.name} action={<Badge tone={badge.tone}>{badge.text}</Badge>} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Details</h2>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-muted">Tenant</dt>
              <dd className="font-medium">
                <Link href={`/tenants/${bill.tenant.id}`} className="text-brand underline">
                  {bill.tenant.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Room and bed</dt>
              <dd className="font-medium">
                Room {bill.stay.bed.room.roomNumber} · Bed {bill.stay.bed.label}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Type</dt>
              <dd className="font-medium">{label(bill.type)}</dd>
            </div>
            <div>
              <dt className="text-muted">Due date</dt>
              <dd className="font-medium">{dateText(bill.dueDate)}</dd>
            </div>
            <div>
              <dt className="text-muted">Amount</dt>
              <dd className="font-medium">{inr(bill.amount)}</dd>
            </div>
            <div>
              <dt className="text-muted">Paid so far</dt>
              <dd className="font-medium text-ok">{inr(bill.paidAmount)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted">Balance due</dt>
              <dd className={`text-xl font-semibold ${open && Number(bill.balance) > 0 ? "text-bad" : ""}`}>{inr(bill.balance)}</dd>
            </div>
          </dl>
          <div className="mt-5 border-t border-line pt-5">
            <BillActions billId={bill.id} status={bill.status} isOverdue={bill.isOverdue} paidAmount={bill.paidAmount} isOwner={me.role === "OWNER"} />
          </div>
        </Card>

        {open ? (
          <Card>
            <h2 className="mb-4 font-semibold">Record a payment</h2>
            <RecordPaymentForm billId={bill.id} balance={bill.balance} />
          </Card>
        ) : (
          <Card>
            <h2 className="font-semibold">Record a payment</h2>
            <p className="mt-3 text-sm text-muted">{bill.status === "PAID" ? "This bill is fully paid." : "This bill is cancelled. Reopen it to record a payment."}</p>
          </Card>
        )}

        <Card className="lg:col-span-2">
          <h2 className="font-semibold">Payments on this bill</h2>
          {bill.payments.length === 0 ? (
            <p className="py-3 text-sm text-muted">No payments yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {bill.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <Link href={`/payments/${p.id}`} className="font-medium text-brand underline">
                      {p.receiptNumber}
                    </Link>
                    <p className="text-muted">
                      {dateText(p.paidAt)} · {label(p.method)}
                      {p.reference ? ` · ${p.reference}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold text-ok">{inr(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
