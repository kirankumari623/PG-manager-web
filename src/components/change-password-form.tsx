"use client";

import { FormEvent, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert, Button, Field } from "@/components/ui";

export function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);
    setFields({});
    setLoading(true);
    try {
      await api("/auth/change-password", { body: { currentPassword: current, newPassword: next }, keepSession: true });
      setCurrent("");
      setNext("");
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fieldErrors);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      {done && <Alert tone="success">Password changed.</Alert>}
      <Field id="current" label="Current password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={fields.currentPassword?.[0]} required />
      <Field id="next" label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} error={fields.newPassword?.[0]} hint="At least 8 characters." required />
      <Button type="submit" loading={loading}>
        Change password
      </Button>
    </form>
  );
}
