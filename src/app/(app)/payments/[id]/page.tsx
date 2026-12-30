import type { Metadata } from "next";
import Link from "next/link";
import { ReceiptActions } from "@/components/receipt-actions";
import { Card } from "@/components/ui";
import { billTitle, dateText, inr, label } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { Receipt } from "@/lib/types";

export const metadata: Metadata = { title: "Receipt" };

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff();
  const { receipt } = await serverGet<{ receipt: Receipt }>(`/api/payments/${id}`);
  const balance = Number(receipt.bill.balanceNow);

  return (
    <>
      <Link href="/payments" className="mb-3 inline-block text-sm font-medium text-brand underline print:hidden">
        ← All payments
      </Link>

      <Card className="mx-auto max-w-xl p-8!">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
          <div>
            <h1 className="text-xl font-semibold">{receipt.organization.name}</h1>
            <p className="text-sm text-muted">
              {receipt.organization.phone ?? ""}
              {receipt.organization.phone && receipt.organization.email ? " · " : ""}
              {receipt.organization.email ?? ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted">Payment receipt</p>
            <p className="font-semibold">{receipt.receiptNumber}</p>
          </div>
        </div>

        <div className="py-6 text-center">
          <p className="text-sm text-muted">Amount received</p>
          <p className="text-4xl font-semibold tracking-tight">{inr(receipt.amount)}</p>
          <p className="mt-1 text-sm text-muted">{dateText(receipt.paidAt)}</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-5 text-sm">
          <div>
            <dt className="text-muted">Received from</dt>
            <dd className="font-medium">{receipt.tenant.name}</dd>
            <dd className="text-muted">{receipt.tenant.phone}</dd>
          </div>
          <div>
            <dt className="text-muted">Room and bed</dt>
            <dd className="font-medium">
              Room {receipt.bill.stay.bed.room.roomNumber} · Bed {receipt.bill.stay.bed.label}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Payment for</dt>
            <dd className="font-medium">{billTitle(receipt.bill)}</dd>
          </div>
          <div>
            <dt className="text-muted">Paid by</dt>
            <dd className="font-medium">
              {label(receipt.method)}
              {receipt.reference ? ` · ${receipt.reference}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Bill total</dt>
            <dd className="font-medium">{inr(receipt.bill.amount)}</dd>
          </div>
          <div>
            <dt className="text-muted">Balance due now</dt>
            <dd className={`font-medium ${balance > 0 ? "text-bad" : "text-ok"}`}>{balance > 0 ? inr(balance) : "Nothing due"}</dd>
          </div>
          {receipt.receivedBy && (
            <div className="col-span-2">
              <dt className="text-muted">Received by</dt>
              <dd className="font-medium">{receipt.receivedBy}</dd>
            </div>
          )}
          {receipt.notes && (
            <div className="col-span-2">
              <dt className="text-muted">Notes</dt>
              <dd>{receipt.notes}</dd>
            </div>
          )}
        </dl>
      </Card>

      <div className="mx-auto mt-4 max-w-xl print:hidden">
        <ReceiptActions paymentId={id} />
        <p className="mt-4 text-sm">
          <Link href={`/bills/${receipt.bill.id}`} className="font-medium text-brand underline">
            View the bill
          </Link>
          {" · "}
          <Link href={`/tenants/${receipt.tenant.id}`} className="font-medium text-brand underline">
            View the tenant
          </Link>
        </p>
      </div>
    </>
  );
}
