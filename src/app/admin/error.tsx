"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-zinc-950 text-zinc-100">
      <div className="flex max-w-md flex-col items-center gap-6 px-4 text-center">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="text-zinc-400">
          An error occurred in the admin panel. Please try again or return to
          the admin dashboard.
        </p>
        <div className="flex gap-3">
          <Button onClick={reset} variant="default">
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin">Back to Admin</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
