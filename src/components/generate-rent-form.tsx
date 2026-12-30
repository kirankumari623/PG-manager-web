"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { currentMonthInput } from "@/lib/format";
import { Alert, Button, Card, Field } from "@/components/ui";

interface Result {
  month: string;
  eligibleStays: number;
  created: number;
  alreadyExisted: number;
}

export function GenerateRentForm() {
  const { run, loading, error, fields } = useAction();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(currentMonthInput());
  const [dueDay, setDueDay] = useState("5");
  const [result, setResult] = useState<Result | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setResult(null);
    const r = await run(() => api<Result>("/bills/generate", { body: { month, dueDay: Number(dueDay) } }));
    if (r.ok) setResult(r.value);
  }

  if (!open) return <Button onClick={() => setOpen(true)}>Generate rent</Button>;

  return (
    <Card className="w-full">
      <h2 className="font-semibold">Generate rent bills</h2>
      <p className="mt-1 text-sm text-muted">Creates one rent bill for everyone staying in that month. It is safe to press twice: nobody is billed twice.</p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-3" noValidate>
        {error && (
          <div className="sm:col-span-3">
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        {result && (
          <div className="sm:col-span-3">
            <Alert tone={result.created > 0 ? "success" : "info"}>
              {result.created > 0 ? `Created ${result.created} bill${result.created === 1 ? "" : "s"} for ${result.month}.` : `No new bills for ${result.month}.`}
              {result.alreadyExisted > 0 && ` ${result.alreadyExisted} already existed.`}
              {result.eligibleStays === 0 && " Nobody was staying in that month."}
            </Alert>
          </div>
        )}
        <Field id="g-month" label="Month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} error={fields.month?.[0]} required />
        <Field id="g-day" label="Due on day (1 to 28)" type="number" min={1} max={28} value={dueDay} onChange={(e) => setDueDay(e.target.value)} error={fields.dueDay?.[0]} />
        <div className="flex items-end gap-2">
          <Button type="submit" loading={loading} disabled={!month}>
            Generate
          </Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
      </form>
    </Card>
  );
}
