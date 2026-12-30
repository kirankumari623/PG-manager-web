"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import type { GenderPolicy, Property } from "@/lib/types";
import { Alert, Button, CheckField, Field, SelectField, TextAreaField } from "@/components/ui";

export function PropertySettingsForm({ property, availableBeds }: { property: Property; availableBeds: number }) {
  const { run, loading, error, fields } = useAction();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: property.name,
    addressLine: property.addressLine,
    city: property.city,
    state: property.state ?? "",
    pincode: property.pincode ?? "",
    locality: property.locality ?? "",
    description: property.description ?? "",
    genderPolicy: property.genderPolicy as GenderPolicy,
    amenities: property.amenities.join(", "),
    contactPhone: property.contactPhone ?? "",
    isListed: property.isListed,
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setSaved(false);
    setForm({ ...form, [key]: e.target.value });
  };
  const orNull = (v: string) => (v.trim() ? v.trim() : null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const result = await run(() =>
      api(`/properties/${property.id}`, {
        method: "PATCH",
        body: {
          name: form.name.trim(),
          addressLine: form.addressLine.trim(),
          city: form.city.trim(),
          state: orNull(form.state),
          pincode: orNull(form.pincode),
          locality: orNull(form.locality),
          description: orNull(form.description),
          genderPolicy: form.genderPolicy,
          amenities: form.amenities.split(",").map((a) => a.trim()).filter(Boolean),
          contactPhone: orNull(form.contactPhone),
          isListed: form.isListed,
        },
      })
    );
    if (result.ok) setSaved(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {error && (
        <div className="sm:col-span-2">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      {saved && (
        <div className="sm:col-span-2">
          <Alert tone="success">Saved.</Alert>
        </div>
      )}

      <Field id="s-name" label="Name" value={form.name} onChange={set("name")} error={fields.name?.[0]} required />
      <Field id="s-city" label="City" value={form.city} onChange={set("city")} error={fields.city?.[0]} required />
      <div className="sm:col-span-2">
        <Field id="s-address" label="Address" value={form.addressLine} onChange={set("addressLine")} error={fields.addressLine?.[0]} required />
      </div>
      <Field id="s-state" label="State" value={form.state} onChange={set("state")} />
      <Field id="s-pin" label="Pincode" value={form.pincode} onChange={set("pincode")} inputMode="numeric" />

      <div className="border-t border-line pt-4 sm:col-span-2">
        <h3 className="font-semibold">Public listing</h3>
        <p className="mt-1 text-sm text-muted">When this is on, people can find this PG in room search without logging in. Tenant details are never shown.</p>
      </div>
      <div className="sm:col-span-2">
        <CheckField
          id="s-listed"
          label="Show this PG in room search"
          checked={form.isListed}
          onChange={(e) => {
            setSaved(false);
            setForm({ ...form, isListed: e.target.checked });
          }}
        />
        {form.isListed && availableBeds === 0 && (
          <p className="mt-2 text-sm text-warn">No bed is free right now, so it will not show in search until one is.</p>
        )}
      </div>
      <Field id="s-locality" label="Area / locality" value={form.locality} onChange={set("locality")} placeholder="Gandhi Nagar" />
      <SelectField id="s-gender" label="Who can stay" value={form.genderPolicy} onChange={set("genderPolicy")}>
        <option value="ANY">Anyone (boys and girls)</option>
        <option value="MALE_ONLY">Boys only</option>
        <option value="FEMALE_ONLY">Girls only</option>
      </SelectField>
      <div className="sm:col-span-2">
        <TextAreaField id="s-desc" label="Description" value={form.description} onChange={set("description")} error={fields.description?.[0]} placeholder="Clean rooms near the market, 5 minutes from the bus stand" />
      </div>
      <Field id="s-amenities" label="Amenities" value={form.amenities} onChange={set("amenities")} hint="Separate with commas, e.g. WiFi, Meals, Laundry" />
      <Field
        id="s-phone"
        label="Contact phone shown to visitors"
        value={form.contactPhone}
        onChange={set("contactPhone")}
        error={fields.contactPhone?.[0]}
        hint="Leave empty to take enquiries only."
        inputMode="tel"
      />

      <div className="sm:col-span-2">
        <Button type="submit" loading={loading}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
