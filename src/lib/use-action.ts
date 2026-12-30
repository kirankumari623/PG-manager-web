"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";

// Runs one button / form action: shows "loading", catches errors for display, and refreshes the page data afterwards.
export function useAction() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function run<T>(work: () => Promise<T>, options: { refresh?: boolean } = {}): Promise<{ ok: true; value: T } | { ok: false }> {
    setLoading(true);
    setError(null);
    setFields({});
    try {
      const value = await work();
      if (options.refresh !== false) router.refresh();
      return { ok: true, value };
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setFields(typeof e.fieldErrors === "object" && e.fieldErrors ? e.fieldErrors : {});
      } else {
        setError("Something went wrong. Please try again.");
      }
      return { ok: false };
    } finally {
      setLoading(false);
    }
  }

  return { run, loading, error, fields, setError, router };
}
