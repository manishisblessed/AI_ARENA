"use client";

import { signOut, useSession } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UserMenu({ variant = "sidebar" }: { variant?: "sidebar" | "inline" }) {
  const { data: session } = useSession();

  return (
    <div
      className={
        variant === "sidebar"
          ? "flex items-center gap-3 border-t border-zinc-800/80 px-5 py-4"
          : "flex items-center gap-3"
      }
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/30 to-violet-500/30 text-sm font-semibold text-violet-200">
        {session?.user?.name?.[0]?.toUpperCase() ??
          session?.user?.email?.[0]?.toUpperCase() ??
          "?"}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-200">
          {session?.user?.name ?? "User"}
        </p>
        <p className="truncate text-xs text-zinc-500">
          {session?.user?.email}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => signOut({ callbackUrl: "/" })}
        title="Sign out"
        aria-label="Sign out"
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}
