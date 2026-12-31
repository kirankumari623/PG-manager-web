"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { Alert, Button, TextAreaField } from "@/components/ui";

export function CommentForm({ complaintId }: { complaintId: string }) {
  const { run, loading, error, fields } = useAction();
  const [body, setBody] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const r = await run(() => api(`/complaints/${complaintId}/comments`, { body: { body: body.trim() } }));
    if (r.ok) setBody("");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <TextAreaField id="cm-body" label="Reply to the tenant" value={body} onChange={(e) => setBody(e.target.value)} error={fields.body?.[0]} placeholder="The plumber will come tomorrow morning" />
      <Button type="submit" loading={loading} disabled={!body.trim()}>
        Send reply
      </Button>
    </form>
  );
}
