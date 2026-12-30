"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { todayInput } from "@/lib/format";
import { Alert, Button, Card, Field, SelectField } from "@/components/ui";

export interface StayOption {
  id: string;
  tenantName: string;
  roomNumber: string;
  bedLabel: string;
}

export function AddChargeForm({ stays }: { stays: StayOption[] }) {
  const { run, loading, error, fields } = useAction();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ stayId: "", type: "ELECTRICITY", amount: "", dueDate: todayInput(), description: "" });
  const [done, setDone] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setDone(false);
    setForm({ ...form, [key]: e.target.value });
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setDone(false);
    const r = await run(() =>
      api("/bills", { body: { stayId: form.stayId, type: form.type, amount: Number(form.amount), dueDate: form.dueDate, description: form.description.trim() } })
    );
    if (r.ok) {
      setDone(true);
      setForm({ ...form, amount: "", description: "" });
    }
  }

  if (!open) return <Button variant="secondary" onClick={() => setOpen(true)}>Add a charge</Button>;

  return (
    <Card className="w-full">
      <h2 className="font-semibold">Add a charge</h2>
      <p className="mt-1 text-sm text-muted">For one tenant: electricity, a late fee, damages or anything else. Rent is created by &quot;Generate rent&quot;.</p>
      {stays.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nobody is checked in right now, so there is no one to charge.</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
          {error && (
            <div className="sm:col-span-2">
              <Alert tone="error">{error}</Alert>
            </div>
          )}
          {done && (
            <div className="sm:col-span-2">
              <Alert tone="success">Charge added.</Alert>
            </div>
          )}
          <SelectField id="c-stay" label="Tenant" value={form.stayId} onChange={set("stayId")} error={fields.stayId?.[0]} required>
            <option value="">Choose a tenant...</option>
            {stays.map((s) => (
              <option key={s.id} value={s.id}>
                {s.tenantName} (Room {s.roomNumber}, Bed {s.bedLabel})
              </option>
            ))}
          </SelectField>
          <SelectField id="c-type" label="Type" value={form.type} onChange={set("type")}>
            <option value="ELECTRICITY">Electricity</option>
            <option value="LATE_FEE">Late fee</option>
            <option value="OTHER">Other</option>
          </SelectField>
          <Field id="c-amount" label="Amount" type="number" min={0} step="0.01" value={form.amount} onChange={set("amount")} error={fields.amount?.[0]} required />
          <Field id="c-due" label="Due date" type="date" value={form.dueDate} onChange={set("dueDate")} error={fields.dueDate?.[0]} required />
          <div className="sm:col-span-2">
            <Field id="c-desc" label="Note shown on the bill" value={form.description} onChange={set("description")} error={fields.description?.[0]} placeholder="Electricity for December" required />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={loading} disabled={!form.stayId}>
              Add charge
            </Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
