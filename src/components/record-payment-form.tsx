"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { inr, todayInput } from "@/lib/format";
import type { Payment } from "@/lib/types";
import { Alert, Button, Field, SelectField, TextAreaField } from "@/components/ui";

export function RecordPaymentForm({ billId, balance }: { billId: string; balance: string }) {
  const { run, loading, error, fields, router } = useAction();
  const [amount, setAmount] = useState(String(Number(balance)));
  const [method, setMethod] = useState("CASH");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(todayInput());
  const [notes, setNotes] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const r = await run(
      () =>
        api<{ payment: Payment }>(`/bills/${billId}/payments`, {
          body: {
            amount: Number(amount),
            method,
            ...(reference.trim() ? { reference: reference.trim() } : {}),
            ...(date && date !== todayInput() ? { paidAt: date } : {}),
            ...(notes.trim() ? { notes: notes.trim() } : {}),
          },
        }),
      { refresh: false }
    );
    // Go straight to the receipt.
    if (r.ok) router.push(`/payments/${r.value.payment.id}`);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {error && (
        <div className="sm:col-span-2">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <Field id="pay-amount" label="Amount received" type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} error={fields.amount?.[0]} hint={`Balance due: ${inr(balance)}. Enter less for a part payment.`} required />
      <SelectField id="pay-method" label="Paid by" value={method} onChange={(e) => setMethod(e.target.value)} error={fields.method?.[0]}>
        <option value="CASH">Cash</option>
        <option value="UPI">UPI</option>
        <option value="BANK_TRANSFER">Bank transfer</option>
        <option value="CARD">Card</option>
        <option value="CHEQUE">Cheque</option>
        <option value="OTHER">Other</option>
      </SelectField>
      <Field id="pay-ref" label="Reference (optional)" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="UPI transaction id, cheque number" />
      <Field id="pay-date" label="Date received" type="date" max={todayInput()} value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="sm:col-span-2">
        <TextAreaField id="pay-notes" label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" loading={loading} disabled={!amount}>
          Record payment
        </Button>
      </div>
    </form>
  );
}
