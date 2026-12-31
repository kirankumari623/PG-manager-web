"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import type { Announcement } from "@/lib/types";
import { Alert, Button, Card, CheckField, Field, SelectField, TextAreaField } from "@/components/ui";

interface PropertyOption {
  id: string;
  name: string;
}

// Used for a new notice (no "announcement") and for editing one.
export function AnnouncementForm({
  properties,
  announcement,
  onDone,
}: {
  properties: PropertyOption[];
  announcement?: Announcement;
  onDone?: () => void;
}) {
  const editing = Boolean(announcement);
  const { run, loading, error, fields } = useAction();
  const [open, setOpen] = useState(editing);
  const [form, setForm] = useState({
    title: announcement?.title ?? "",
    body: announcement?.body ?? "",
    propertyId: announcement?.propertyId ?? "",
    expiresOn: announcement?.expiresOn ? announcement.expiresOn.slice(0, 10) : "",
    isPinned: announcement?.isPinned ?? false,
    sendEmail: false,
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const base = { title: form.title.trim(), body: form.body.trim(), isPinned: form.isPinned };
    const r = editing
      ? await run(() => api(`/announcements/${announcement!.id}`, { method: "PATCH", body: { ...base, propertyId: form.propertyId || null, expiresOn: form.expiresOn || null } }))
      : await run(() =>
          api("/announcements", {
            body: { ...base, ...(form.propertyId ? { propertyId: form.propertyId } : {}), ...(form.expiresOn ? { expiresOn: form.expiresOn } : {}), sendEmail: form.sendEmail },
          })
        );
    if (r.ok) {
      if (!editing) setForm({ title: "", body: "", propertyId: "", expiresOn: "", isPinned: false, sendEmail: false });
      if (!editing) setOpen(false);
      onDone?.();
    }
  }

  if (!open) return <Button onClick={() => setOpen(true)}>New notice</Button>;

  const fieldsView = (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {error && (
        <div className="sm:col-span-2">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <div className="sm:col-span-2">
        <Field id={`an-title-${announcement?.id ?? "new"}`} label="Title" value={form.title} onChange={set("title")} error={fields.title?.[0]} placeholder="Water supply off on Sunday" required />
      </div>
      <div className="sm:col-span-2">
        <TextAreaField id={`an-body-${announcement?.id ?? "new"}`} label="Message" value={form.body} onChange={set("body")} error={fields.body?.[0]} required />
      </div>
      <SelectField id={`an-prop-${announcement?.id ?? "new"}`} label="Who sees it" value={form.propertyId} onChange={set("propertyId")}>
        <option value="">All tenants</option>
        {properties.map((p) => (
          <option key={p.id} value={p.id}>
            Only {p.name}
          </option>
        ))}
      </SelectField>
      <Field id={`an-exp-${announcement?.id ?? "new"}`} label="Show until (optional)" type="date" value={form.expiresOn} onChange={set("expiresOn")} error={fields.expiresOn?.[0]} hint="Leave empty to show it until you delete it." />
      <div className="space-y-3 sm:col-span-2">
        <CheckField id={`an-pin-${announcement?.id ?? "new"}`} label="Pin to the top" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
        {!editing && <CheckField id="an-email" label="Also email it to tenants now" hint="Tenants without an email address are skipped." checked={form.sendEmail} onChange={(e) => setForm({ ...form, sendEmail: e.target.checked })} />}
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" loading={loading}>
          {editing ? "Save notice" : "Post notice"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => (editing ? onDone?.() : setOpen(false))}>
          Cancel
        </Button>
      </div>
    </form>
  );

  if (editing) return <div className="mt-4 rounded-lg bg-subtle p-4">{fieldsView}</div>;
  return (
    <Card className="w-full">
      <h2 className="mb-4 font-semibold">New notice</h2>
      {fieldsView}
    </Card>
  );
}
