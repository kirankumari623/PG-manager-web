"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { Alert, Button, Field } from "@/components/ui";

interface Props {
  tenantId: string;
  hasLogin: boolean;
  email: string | null;
}

// Owner only: gives a tenant a login for the app, or resets a forgotten password.
export function TenantLoginPanel({ tenantId, hasLogin, email }: Props) {
  const { run, loading, error, fields } = useAction();
  const [loginEmail, setLoginEmail] = useState(email ?? "");
  const [password, setPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function create() {
    setCopied(false);
    const result = await run(() =>
      api<{ temporaryPassword?: string }>(`/tenants/${tenantId}/account`, { body: loginEmail.trim() ? { email: loginEmail.trim() } : {} })
    );
    if (result.ok) setPassword(result.value.temporaryPassword ?? null);
  }

  async function reset() {
    if (!window.confirm("Reset this tenant's password? Their old password stops working.")) return;
    setCopied(false);
    const result = await run(() => api<{ temporaryPassword?: string }>(`/tenants/${tenantId}/account/reset-password`, { body: {} }));
    if (result.ok) setPassword(result.value.temporaryPassword ?? null);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(password ?? "");
      setCopied(true);
    } catch {
      /* the password is on screen, so it can still be copied by hand */
    }
  }

  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}

      {password && (
        <Alert tone="success">
          <p className="font-medium">Temporary password</p>
          <p className="mt-1 select-all font-mono text-base">{password}</p>
          <p className="mt-2">Share it with the tenant now. It is shown only this once, and they can change it after logging in.</p>
          <button type="button" onClick={copy} className="mt-2 text-sm font-medium underline">
            {copied ? "Copied" : "Copy password"}
          </button>
        </Alert>
      )}

      {hasLogin ? (
        <>
          <p className="text-sm text-muted">This tenant can log in to see their bills and payments.</p>
          <Button variant="secondary" onClick={reset} loading={loading}>
            Reset password
          </Button>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">Create a login so this tenant can see their bills, payments and notices.</p>
          <Field id="login-email" label="Login email" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} error={fields.email?.[0]} />
          <Button onClick={create} loading={loading}>
            Create login
          </Button>
        </>
      )}
    </div>
  );
}
