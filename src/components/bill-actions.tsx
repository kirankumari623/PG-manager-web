"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import type { BillStatus } from "@/lib/types";
import { Alert, Button } from "@/components/ui";

interface Props {
  billId: string;
  status: BillStatus;
  isOverdue: boolean;
  paidAmount: string;
  isOwner: boolean;
}

// Email the bill, and cancel / reopen it.
export function BillActions({ billId, status, isOverdue, paidAmount, isOwner }: Props) {
  const { run, loading, error } = useAction();
  const [message, setMessage] = useState<string | null>(null);
  const cancelled = status === "CANCELLED";
  const canCancel = isOwner && !cancelled && Number(paidAmount) === 0;

  async function email() {
    setMessage(null);
    const r = await run(() => api<{ result: { to?: string } }>(`/notifications/bills/${billId}`, { body: {} }), { refresh: false });
    if (r.ok) setMessage(`${isOverdue ? "Reminder" : "Bill"} emailed${r.value.result.to ? ` to ${r.value.result.to}` : ""}.`);
  }

  async function cancel() {
    if (!window.confirm("Cancel this bill? The tenant will no longer owe it. You can reopen it later.")) return;
    setMessage(null);
    await run(() => api(`/bills/${billId}/cancel`, { method: "POST", body: {} }));
  }

  async function reopen() {
    setMessage(null);
    await run(() => api(`/bills/${billId}/reopen`, { method: "POST", body: {} }));
  }

  return (
    <div className="space-y-3">
      {error && <Alert tone="error">{error}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}
      <div className="flex flex-wrap gap-3">
        {!cancelled && status !== "PAID" && (
          <Button variant="secondary" onClick={email} loading={loading}>
            {isOverdue ? "Email reminder" : "Email bill"}
          </Button>
        )}
        {canCancel && (
          <Button variant="secondary" onClick={cancel} disabled={loading}>
            Cancel bill
          </Button>
        )}
        {isOwner && cancelled && (
          <Button variant="secondary" onClick={reopen} loading={loading}>
            Reopen bill
          </Button>
        )}
      </div>
    </div>
  );
}
