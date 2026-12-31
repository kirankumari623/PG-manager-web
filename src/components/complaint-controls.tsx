"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import type { ComplaintDetail } from "@/lib/types";
import { Alert, Button, SelectField, TextAreaField } from "@/components/ui";

// Owner and staff: change the status and priority, and write what was done.
export function ComplaintControls({ complaint }: { complaint: ComplaintDetail }) {
  const { run, loading, error, fields } = useAction();
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<string>(complaint.status);
  const [priority, setPriority] = useState<string>(complaint.priority);
  const [note, setNote] = useState(complaint.resolutionNote ?? "");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const r = await run(() =>
      api(`/complaints/${complaint.id}`, {
        method: "PATCH",
        body: { status, priority, resolutionNote: note.trim() ? note.trim() : null },
      })
    );
    if (r.ok) setSaved(true);
  }

  const mark = (next: string) => () => {
    setSaved(false);
    setStatus(next);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      {saved && <Alert tone="success">Saved. The tenant gets an alert when the status changes.</Alert>}

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={status === "IN_PROGRESS" ? "primary" : "secondary"} onClick={mark("IN_PROGRESS")}>
          Start work
        </Button>
        <Button type="button" variant={status === "RESOLVED" ? "primary" : "secondary"} onClick={mark("RESOLVED")}>
          Mark resolved
        </Button>
        <Button type="button" variant={status === "OPEN" ? "primary" : "secondary"} onClick={mark("OPEN")}>
          Reopen
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField id="cc-status" label="Status" value={status} onChange={(e) => { setSaved(false); setStatus(e.target.value); }} error={fields.status?.[0]}>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </SelectField>
        <SelectField id="cc-priority" label="Priority" value={priority} onChange={(e) => { setSaved(false); setPriority(e.target.value); }} error={fields.priority?.[0]}>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </SelectField>
      </div>
      <TextAreaField id="cc-note" label="What was done (shown to the tenant)" value={note} onChange={(e) => { setSaved(false); setNote(e.target.value); }} error={fields.resolutionNote?.[0]} placeholder="Replaced the tap washer" />
      <Button type="submit" loading={loading}>
        Save changes
      </Button>
    </form>
  );
}
