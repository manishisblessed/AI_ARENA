"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminNavLink() {
  const { data: session } = useSession();
  const pathname = usePathname();

  if (session?.user?.platformRole !== "ADMIN") return null;

  const active = pathname.startsWith("/admin");

  return (
    <Link
      href="/admin"
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-rose-500/15 text-rose-200"
          : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
      )}
    >
      <Shield className="h-4 w-4 shrink-0" />
      Admin
    </Link>
  );
}
