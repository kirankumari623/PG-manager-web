"use client";

import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import type { EnquiryStatus } from "@/lib/types";
import { Alert, Button } from "@/components/ui";

export function EnquiryActions({ id, status }: { id: string; status: EnquiryStatus }) {
  const { run, loading, error } = useAction();
  const set = (next: EnquiryStatus) => () => run(() => api(`/enquiries/${id}`, { method: "PATCH", body: { status: next } }));

  return (
    <div className="space-y-2">
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        {status !== "CONTACTED" && (
          <Button variant="secondary" onClick={set("CONTACTED")} disabled={loading}>
            I contacted them
          </Button>
        )}
        {status !== "CLOSED" && (
          <Button variant="secondary" onClick={set("CLOSED")} disabled={loading}>
            Close
          </Button>
        )}
        {status !== "NEW" && (
          <Button variant="secondary" onClick={set("NEW")} disabled={loading}>
            Mark as new
          </Button>
        )}
      </div>
    </div>
  );
}
