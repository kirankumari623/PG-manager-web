"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ApiError, postAuth } from "@/lib/api";
import { Alert, Button, Card, Field } from "@/components/ui";

export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState({ organizationName: "", name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string[]>>({});

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFields({});
    setLoading(true);
    try {
      await postAuth("/api/auth/signup", {
        organizationName: form.organizationName.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
      });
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
      <h1 className="text-xl font-semibold tracking-tight">Create your PG account</h1>
      <p className="mt-1 text-sm text-muted">The first month is free.</p>

      <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        <Field id="organizationName" label="PG or business name" value={form.organizationName} onChange={set("organizationName")} error={fields.organizationName?.[0]} required />
        <Field id="name" label="Your name" autoComplete="name" value={form.name} onChange={set("name")} error={fields.name?.[0]} required />
        <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={fields.email?.[0]} required />
        <Field id="phone" label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={fields.phone?.[0]} />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
          error={fields.password?.[0]}
          hint="At least 8 characters."
          required
        />
        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-5 text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand underline">
          Log in
        </Link>
      </p>
    </Card>
  );
}
