"use client";

import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold">We could not load this page</h1>
      <p className="text-sm text-muted">Check that the backend is running (npm run dev in the backend folder), then try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
