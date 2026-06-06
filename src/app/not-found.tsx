import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-100">
      <div className="flex max-w-md flex-col items-center gap-6 px-4 text-center">
        <FileQuestion className="h-12 w-12 text-zinc-500" />
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-zinc-400">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button asChild variant="default">
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
}
