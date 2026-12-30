"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { currentMonthInput } from "@/lib/format";
import { Alert, Button, Card, CheckField, Field, SelectField } from "@/components/ui";

interface Summary {
  total: number;
  sent: number;
  failed: number;
  skipped: number;
}

export function EmailBillsForm() {
  const { run, loading, error, fields } = useAction();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"BILL" | "REMINDER">("BILL");
  const [month, setMonth] = useState(currentMonthInput());
  const [resend, setResend] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSummary(null);
    const r = await run(
      () => api<Summary>("/notifications/bills", { body: kind === "BILL" ? { kind, month, resend } : { kind, resend } }),
      { refresh: false }
    );
    if (r.ok) setSummary(r.value);
  }

  if (!open) return <Button variant="secondary" onClick={() => setOpen(true)}>Email bills</Button>;

  return (
    <Card className="w-full">
      <h2 className="font-semibold">Email bills to tenants</h2>
      <p className="mt-1 text-sm text-muted">Tenants without an email address are skipped. A bill already emailed is not sent again unless you tick the box.</p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
        {error && (
          <div className="sm:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        {summary && (
          <div className="sm:col-span-2">
            <Alert tone={summary.failed > 0 ? "warning" : "success"}>
              {summary.sent} sent, {summary.skipped} skipped, {summary.failed} failed (out of {summary.total}).
            </Alert>
          </div>
        )}
        <SelectField id="e-kind" label="What to send" value={kind} onChange={(e) => setKind(e.target.value as "BILL" | "REMINDER")}>
          <option value="BILL">The month&apos;s rent bills</option>
          <option value="REMINDER">A reminder to everyone with an overdue bill</option>
        </SelectField>
        {kind === "BILL" ? <Field id="e-month" label="Month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} error={fields.month?.[0]} required /> : <div />}
        <div className="sm:col-span-2">
          <CheckField id="e-resend" label="Send again even if already emailed" checked={resend} onChange={(e) => setResend(e.target.checked)} />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" loading={loading}>
            Send emails
          </Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
      </form>
    </Card>
  );
}
