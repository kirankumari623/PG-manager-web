"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { Alert, Button, Card, CheckField, Field, SelectField } from "@/components/ui";

export const SHARING_OPTIONS = [
  { value: "SINGLE", label: "Single (1 bed)" },
  { value: "DOUBLE", label: "Double (2 beds)" },
  { value: "TRIPLE", label: "Triple (3 beds)" },
  { value: "QUAD", label: "Quad (4 beds)" },
  { value: "DORMITORY", label: "Dormitory (you choose)" },
];

export function AddRoomForm({ propertyId }: { propertyId: string }) {
  const { run, loading, error, fields } = useAction();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    roomNumber: "",
    floor: "0",
    sharingType: "DOUBLE",
    bedCount: "",
    monthlyRent: "",
    securityDeposit: "",
    hasAC: false,
    hasAttachedBath: false,
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await run(() =>
      api("/rooms", {
        body: {
          propertyId,
          roomNumber: form.roomNumber.trim(),
          floor: Number(form.floor || 0),
          sharingType: form.sharingType,
          ...(form.sharingType === "DORMITORY" && form.bedCount ? { bedCount: Number(form.bedCount) } : {}),
          monthlyRent: Number(form.monthlyRent),
          securityDeposit: Number(form.securityDeposit || 0),
          hasAC: form.hasAC,
          hasAttachedBath: form.hasAttachedBath,
        },
      })
    );
    if (result.ok) {
      setForm({ ...form, roomNumber: "", monthlyRent: "", securityDeposit: "" });
      setOpen(false);
    }
  }

  if (!open) return <Button onClick={() => setOpen(true)}>Add room</Button>;

  return (
    <Card className="w-full">
      <h2 className="font-semibold">New room</h2>
      <p className="mt-1 text-sm text-muted">The beds are created for you. The rent and deposit below apply to each bed, and you can change a single bed later.</p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
        {error && (
          <div className="sm:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        <Field id="r-number" label="Room number" value={form.roomNumber} onChange={set("roomNumber")} error={fields.roomNumber?.[0]} placeholder="101" required />
        <Field id="r-floor" label="Floor" type="number" value={form.floor} onChange={set("floor")} error={fields.floor?.[0]} />
        <SelectField id="r-sharing" label="Sharing" value={form.sharingType} onChange={set("sharingType")}>
          {SHARING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </SelectField>
        {form.sharingType === "DORMITORY" ? (
          <Field id="r-beds" label="Number of beds" type="number" min={1} max={50} value={form.bedCount} onChange={set("bedCount")} error={fields.bedCount?.[0]} required />
        ) : (
          <div />
        )}
        <Field id="r-rent" label="Rent per bed (per month)" type="number" min={0} value={form.monthlyRent} onChange={set("monthlyRent")} error={fields.monthlyRent?.[0]} required />
        <Field id="r-deposit" label="Security deposit per bed" type="number" min={0} value={form.securityDeposit} onChange={set("securityDeposit")} error={fields.securityDeposit?.[0]} />
        <CheckField id="r-ac" label="Air conditioned" checked={form.hasAC} onChange={(e) => setForm({ ...form, hasAC: e.target.checked })} />
        <CheckField id="r-bath" label="Attached bathroom" checked={form.hasAttachedBath} onChange={(e) => setForm({ ...form, hasAttachedBath: e.target.checked })} />
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" loading={loading}>
            Create room
          </Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
