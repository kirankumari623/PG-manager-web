"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import type { Tenant } from "@/lib/types";
import { Alert, Button } from "@/components/ui";
import { TenantFields, tenantBody, type TenantFormValues } from "@/components/tenant-fields";

export function TenantProfileForm({ tenant }: { tenant: Tenant }) {
  const { run, loading, error, fields } = useAction();
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState<TenantFormValues>({
    name: tenant.name,
    phone: tenant.phone,
    email: tenant.email ?? "",
    gender: tenant.gender ?? "",
    idProofType: tenant.idProofType ?? "",
    idProofNumber: tenant.idProofNumber ?? "",
    emergencyName: tenant.emergencyName ?? "",
    emergencyPhone: tenant.emergencyPhone ?? "",
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const result = await run(() => api(`/tenants/${tenant.id}`, { method: "PATCH", body: tenantBody(values) }));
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
      <TenantFields
        idPrefix="edit"
        values={values}
        onChange={(next) => {
          setSaved(false);
          setValues(next);
        }}
        fields={fields}
      />
      <div className="sm:col-span-2">
        <Button type="submit" loading={loading}>
          Save profile
        </Button>
      </div>
    </form>
  );
}
