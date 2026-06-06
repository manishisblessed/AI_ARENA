"use client";

import { useQuery } from "@tanstack/react-query";
import { Megaphone, X } from "lucide-react";
import { useState } from "react";

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState<string[]>([]);

  const { data } = useQuery({
    queryKey: ["announcements-active"],
    queryFn: async () => {
      const res = await fetch("/api/announcements/active");
      if (!res.ok) return [];
      const json = await res.json();
      return json.announcements as { id: string; title: string; message: string }[];
    },
    staleTime: 60_000,
  });

  const visible = data?.filter((a) => !dismissed.includes(a.id)) ?? [];
  if (visible.length === 0) return null;

  const latest = visible[0];

  return (
    <div className="border-b border-violet-500/20 bg-violet-500/10 px-4 py-2.5">
      <div className="mx-auto flex max-w-4xl items-start gap-3">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-violet-200">{latest.title}</p>
          <p className="text-xs text-violet-200/70">{latest.message}</p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed((d) => [...d, latest.id])}
          className="shrink-0 rounded p-1 text-violet-400 hover:bg-violet-500/20"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
