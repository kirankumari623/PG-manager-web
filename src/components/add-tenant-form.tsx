"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { Alert, Button, Card } from "@/components/ui";
import { emptyTenant, TenantFields, tenantBody, type TenantFormValues } from "@/components/tenant-fields";

export function AddTenantForm() {
  const { run, loading, error, fields, router } = useAction();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<TenantFormValues>(emptyTenant);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await run(() => api<{ tenant: { id: string } }>("/tenants", { body: tenantBody(values) }), { refresh: false });
    if (result.ok) router.push(`/tenants/${result.value.tenant.id}`);
  }

  if (!open) return <Button onClick={() => setOpen(true)}>Add tenant</Button>;

  return (
    <Card className="w-full">
      <h2 className="font-semibold">New tenant</h2>
      <p className="mt-1 text-sm text-muted">After saving you can check them into a bed and create their app login.</p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
        {error && (
          <div className="sm:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        <TenantFields idPrefix="new" values={values} onChange={setValues} fields={fields} />
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" loading={loading}>
            Save tenant
          </Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
