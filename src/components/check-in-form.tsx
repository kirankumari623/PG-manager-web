"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { inr, todayInput } from "@/lib/format";
import type { AvailableBed } from "@/lib/types";
import { Alert, Button, Field, SelectField, TextAreaField } from "@/components/ui";

export function CheckInForm({ tenantId, beds, propertyNames }: { tenantId: string; beds: AvailableBed[]; propertyNames: Record<string, string> }) {
  const { run, loading, error, fields } = useAction();
  const [bedId, setBedId] = useState("");
  const [date, setDate] = useState(todayInput());
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [notes, setNotes] = useState("");

  if (beds.length === 0) {
    return (
      <p className="text-sm text-muted">
        No bed is free right now. Add rooms or free a bed on the{" "}
        <Link href="/properties" className="font-medium text-brand underline">
          Properties
        </Link>{" "}
        page.
      </p>
    );
  }

  // Group the beds by property for the dropdown.
  const groups = new Map<string, AvailableBed[]>();
  for (const bed of beds) {
    const list = groups.get(bed.room.propertyId) ?? [];
    list.push(bed);
    groups.set(bed.room.propertyId, list);
  }

  function pick(id: string) {
    setBedId(id);
    const bed = beds.find((b) => b.id === id);
    // Pre-fill with the bed's rent and deposit; the owner can change them for this tenant.
    setRent(bed ? String(Number(bed.monthlyRent)) : "");
    setDeposit(bed ? String(Number(bed.securityDeposit)) : "");
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await run(() =>
      api("/stays/check-in", {
        body: {
          tenantId,
          bedId,
          // Today means "right now"; another day is sent as that date.
          ...(date && date !== todayInput() ? { checkInDate: date } : {}),
          ...(rent ? { monthlyRent: Number(rent) } : {}),
          ...(deposit ? { securityDeposit: Number(deposit) } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        },
      })
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {error && (
        <div className="sm:col-span-2">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <div className="sm:col-span-2">
        <SelectField id="ci-bed" label="Bed" value={bedId} onChange={(e) => pick(e.target.value)} error={fields.bedId?.[0]} required>
          <option value="">Choose a free bed...</option>
          {[...groups.entries()].map(([propertyId, list]) => (
            <optgroup key={propertyId} label={propertyNames[propertyId] ?? "Property"}>
              {list.map((b) => (
                <option key={b.id} value={b.id}>
                  Room {b.room.roomNumber} · Bed {b.label} · {inr(b.monthlyRent)}
                </option>
              ))}
            </optgroup>
          ))}
        </SelectField>
      </div>
      <Field id="ci-date" label="Check-in date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div />
      <Field id="ci-rent" label="Rent per month" type="number" min={0} value={rent} onChange={(e) => setRent(e.target.value)} hint="Pre-filled from the bed. Change it for this tenant if needed." />
      <Field id="ci-deposit" label="Security deposit" type="number" min={0} value={deposit} onChange={(e) => setDeposit(e.target.value)} />
      <div className="sm:col-span-2">
        <TextAreaField id="ci-notes" label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" loading={loading} disabled={!bedId}>
          Check in
        </Button>
      </div>
    </form>
  );
}
