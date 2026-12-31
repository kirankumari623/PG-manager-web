"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { dateText, dateTimeText } from "@/lib/format";
import type { Announcement } from "@/lib/types";
import { Alert, Badge, Card, TextButton } from "@/components/ui";
import { AnnouncementForm } from "@/components/announcement-form";

export function AnnouncementCard({
  announcement: a,
  properties,
  isOwner,
  expired,
}: {
  announcement: Announcement;
  properties: { id: string; name: string }[];
  isOwner: boolean;
  expired: boolean;
}) {
  const { run, loading, error } = useAction();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function togglePin() {
    setMessage(null);
    await run(() => api(`/announcements/${a.id}`, { method: "PATCH", body: { isPinned: !a.isPinned } }));
  }

  async function remove() {
    if (!window.confirm("Delete this notice? Tenants will no longer see it.")) return;
    await run(() => api(`/announcements/${a.id}`, { method: "DELETE" }));
  }

  async function email() {
    if (a.emailedAt && !window.confirm("This notice was already emailed. Email it again?")) return;
    setMessage(null);
    const r = await run(() => api<{ sent: number; skipped: number; failed: number }>(`/announcements/${a.id}/email`, { body: { resend: Boolean(a.emailedAt) } }));
    if (r.ok) setMessage(`Emailed: ${r.value.sent} sent, ${r.value.skipped} skipped, ${r.value.failed} failed.`);
  }

  return (
    <Card className={expired ? "opacity-70" : ""}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold">{a.title}</h2>
          <p className="mt-0.5 text-sm text-muted">
            Posted {dateTimeText(a.createdAt)}
            {a.expiresOn ? ` · shown until ${dateText(a.expiresOn)}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {a.isPinned && <Badge tone="brand">Pinned</Badge>}
          {expired && <Badge tone="neutral">Expired</Badge>}
          <Badge tone="neutral">{a.property ? a.property.name : "All tenants"}</Badge>
          {a.emailedAt && <Badge tone="ok">Emailed</Badge>}
        </div>
      </div>

      <p className="mt-3 whitespace-pre-line text-sm">{a.body}</p>

      {error && (
        <div className="mt-3">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      {message && (
        <div className="mt-3">
          <Alert tone="success">{message}</Alert>
        </div>
      )}

      {isOwner && (
        <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-3">
          <TextButton onClick={() => setEditing(!editing)}>{editing ? "Close editor" : "Edit"}</TextButton>
          <TextButton onClick={togglePin} disabled={loading}>
            {a.isPinned ? "Unpin" : "Pin"}
          </TextButton>
          <TextButton onClick={email} disabled={loading}>
            {a.emailedAt ? "Email again" : "Email to tenants"}
          </TextButton>
          <TextButton tone="bad" onClick={remove} disabled={loading}>
            Delete
          </TextButton>
        </div>
      )}

      {editing && <AnnouncementForm properties={properties} announcement={a} onDone={() => setEditing(false)} />}
    </Card>
  );
}
