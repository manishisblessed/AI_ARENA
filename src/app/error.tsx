"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-100">
        <div className="flex max-w-md flex-col items-center gap-6 px-4 text-center">
          <AlertTriangle className="h-12 w-12 text-red-500" />
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="text-zinc-400">
            An unexpected error occurred. Please try again.
          </p>
          <Button onClick={reset} variant="default">
            Try again
          </Button>
        </div>
      </body>
    </html>
  );
}
