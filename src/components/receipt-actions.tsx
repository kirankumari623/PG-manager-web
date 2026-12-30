"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { Alert, Button } from "@/components/ui";

export function ReceiptActions({ paymentId }: { paymentId: string }) {
  const { run, loading, error } = useAction();
  const [message, setMessage] = useState<string | null>(null);

  async function email() {
    setMessage(null);
    const r = await run(() => api<{ result: { to?: string } }>(`/notifications/payments/${paymentId}/receipt`, { body: {} }), { refresh: false });
    if (r.ok) setMessage(`Receipt emailed${r.value.result.to ? ` to ${r.value.result.to}` : ""}.`);
  }

  return (
    <div className="space-y-3 print:hidden">
      {error && <Alert tone="error">{error}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => window.print()}>Print receipt</Button>
        <Button variant="secondary" onClick={email} loading={loading}>
          Email to tenant
        </Button>
      </div>
    </div>
  );
}
