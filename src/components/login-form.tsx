"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ApiError, postAuth } from "@/lib/api";
import { Alert, Button, Card, Field } from "@/components/ui";

export function LoginForm({ expired }: { expired: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFields({});
    setLoading(true);
    try {
      await postAuth("/api/auth/login", { email: email.trim(), password });
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fieldErrors);
      } else {
        setError("Something went wrong. Please try again.");
      }
      setLoading(false);
    }
  }

  return (
    <Card className="p-6">
      <h1 className="text-xl font-semibold tracking-tight">Log in</h1>
      <p className="mt-1 text-sm text-muted">Owners, staff and tenants all log in here.</p>

      <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
        {expired && !error && <Alert tone="warning">Your login has expired. Please log in again.</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fields.email?.[0]}
          required
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fields.password?.[0]}
          required
        />
        <Button type="submit" loading={loading} className="w-full">
          Log in
        </Button>
      </form>

      <p className="mt-5 text-sm text-muted">
        New PG owner?{" "}
        <Link href="/signup" className="font-medium text-brand underline">
          Create an account
        </Link>
        . Tenants: your owner gives you a login.
      </p>
    </Card>
  );
}
