"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { Alert, Button, Card, Field } from "@/components/ui";

export function AddPropertyForm() {
  const { run, loading, error, fields, router } = useAction();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", addressLine: "", city: "", state: "", pincode: "" });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await run(
      () =>
        api<{ property: { id: string } }>("/properties", {
          body: {
            name: form.name.trim(),
            addressLine: form.addressLine.trim(),
            city: form.city.trim(),
            state: form.state.trim() || undefined,
            pincode: form.pincode.trim() || undefined,
          },
        }),
      { refresh: false }
    );
    if (result.ok) router.push(`/properties/${result.value.property.id}`);
  }

  if (!open) return <Button onClick={() => setOpen(true)}>Add property</Button>;

  return (
    <Card className="w-full">
      <h2 className="font-semibold">New property</h2>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
        {error && (
          <div className="sm:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        <Field id="p-name" label="Name" value={form.name} onChange={set("name")} error={fields.name?.[0]} placeholder="Sunrise PG" required />
        <Field id="p-city" label="City" value={form.city} onChange={set("city")} error={fields.city?.[0]} required />
        <div className="sm:col-span-2">
          <Field id="p-address" label="Address" value={form.addressLine} onChange={set("addressLine")} error={fields.addressLine?.[0]} required />
        </div>
        <Field id="p-state" label="State (optional)" value={form.state} onChange={set("state")} />
        <Field id="p-pin" label="Pincode (optional)" value={form.pincode} onChange={set("pincode")} inputMode="numeric" />
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" loading={loading}>
            Create property
          </Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
