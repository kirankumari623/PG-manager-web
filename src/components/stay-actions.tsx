"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { dateText, inr, todayInput } from "@/lib/format";
import type { Stay } from "@/lib/types";
import { Alert, Button, CheckField, Field, TextAreaField } from "@/components/ui";

// Give notice, cancel notice, and check out, for a tenant who is staying now.
export function StayActions({ stay }: { stay: Stay }) {
  const [mode, setMode] = useState<"none" | "notice" | "checkout">("none");
  const onNotice = Boolean(stay.noticeDate);

  return (
    <div className="mt-5 border-t border-line pt-5">
      {mode === "none" && (
        <div className="flex flex-wrap gap-3">
          {onNotice ? <CancelNotice stayId={stay.id} /> : <Button variant="secondary" onClick={() => setMode("notice")}>Give notice</Button>}
          <Button variant="danger" onClick={() => setMode("checkout")}>
            Check out
          </Button>
        </div>
      )}
      {mode === "notice" && <NoticeForm stay={stay} onClose={() => setMode("none")} />}
      {mode === "checkout" && <CheckOutForm stay={stay} onClose={() => setMode("none")} />}
    </div>
  );
}

function CancelNotice({ stayId }: { stayId: string }) {
  const { run, loading, error } = useAction();
  return (
    <div>
      <Button variant="secondary" loading={loading} onClick={() => run(() => api(`/stays/${stayId}/cancel-notice`, { method: "POST", body: {} }))}>
        Cancel notice (tenant is staying)
      </Button>
      {error && (
        <div className="mt-2">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
    </div>
  );
}

function NoticeForm({ stay, onClose }: { stay: Stay; onClose: () => void }) {
  const { run, loading, error, fields } = useAction();
  const [date, setDate] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await run(() => api(`/stays/${stay.id}/notice`, { body: { expectedCheckOutDate: date } }));
    if (result.ok) onClose();
  }

  return (
    <form onSubmit={onSubmit} className="max-w-sm space-y-4" noValidate>
      <h3 className="font-semibold">Tenant gives notice</h3>
      {error && <Alert tone="error">{error}</Alert>}
      <Field id="n-date" label="Leaving on" type="date" min={todayInput()} value={date} onChange={(e) => setDate(e.target.value)} error={fields.expectedCheckOutDate?.[0]} required />
      <p className="text-sm text-muted">The bed stays occupied until they leave, and shows as free from this date.</p>
      <div className="flex gap-2">
        <Button type="submit" loading={loading} disabled={!date}>
          Save notice
        </Button>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function CheckOutForm({ stay, onClose }: { stay: Stay; onClose: () => void }) {
  const { run, loading, error, fields } = useAction();
  const [date, setDate] = useState(todayInput());
  const [refund, setRefund] = useState("");
  const [deduction, setDeduction] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmDues, setConfirmDues] = useState(false);
  // The backend refuses while money is owed, unless the owner confirms.
  const owes = Boolean(error && error.includes("still owes"));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await run(() =>
      api(`/stays/${stay.id}/check-out`, {
        body: {
          ...(date && date !== todayInput() ? { checkOutDate: date } : {}),
          ...(refund ? { depositRefunded: Number(refund) } : {}),
          ...(deduction ? { depositDeduction: Number(deduction) } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
          ...(confirmDues ? { confirmOutstandingDues: true } : {}),
        },
      })
    );
    if (result.ok) onClose();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-4 sm:grid-cols-2" noValidate>
      <h3 className="font-semibold sm:col-span-2">Check out</h3>
      {error && (
        <div className="sm:col-span-2">
          <Alert tone={owes ? "warning" : "error"}>{error}</Alert>
        </div>
      )}
      <Field id="co-date" label="Check-out date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="self-end text-sm text-muted">Deposit held: {inr(stay.securityDeposit)}</div>
      <Field id="co-refund" label="Deposit returned" type="number" min={0} value={refund} onChange={(e) => setRefund(e.target.value)} error={fields.depositRefunded?.[0]} />
      <Field id="co-deduct" label="Deposit kept (damages, dues)" type="number" min={0} value={deduction} onChange={(e) => setDeduction(e.target.value)} error={fields.depositDeduction?.[0]} />
      <div className="sm:col-span-2">
        <TextAreaField id="co-notes" label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      {owes && (
        <div className="sm:col-span-2">
          <CheckField id="co-confirm" label="Check out anyway" hint="The unpaid amount stays on record. Collect it on the Bills screen later." checked={confirmDues} onChange={(e) => setConfirmDues(e.target.checked)} />
        </div>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" variant="danger" loading={loading} disabled={owes && !confirmDues}>
          Confirm check-out
        </Button>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function NoticeLine({ stay }: { stay: Stay }) {
  if (!stay.noticeDate) return null;
  return (
    <p className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
      Gave notice on {dateText(stay.noticeDate)}. Leaving on <strong>{dateText(stay.expectedCheckOutDate)}</strong>.
    </p>
  );
}
