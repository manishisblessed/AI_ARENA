"use client";

import { Clock, Coins, Hash } from "lucide-react";
import { formatCost, formatMs } from "@/lib/utils";
import type { StreamedResponse } from "@/stores/comparison.store";

interface ComparisonMetricsBarProps {
  responses: StreamedResponse[];
}

export function ComparisonMetricsBar({ responses }: ComparisonMetricsBarProps) {
  const completed = responses.filter((r) => r.status === "completed");
  const totalTokens = completed.reduce(
    (sum, r) => sum + (r.metrics?.tokenUsage ?? 0),
    0
  );
  const totalCost = completed.reduce(
    (sum, r) => sum + (r.metrics?.cost ?? 0),
    0
  );
  const avgTime =
    completed.length > 0
      ? Math.round(
          completed.reduce(
            (sum, r) => sum + (r.metrics?.responseTimeMs ?? 0),
            0
          ) / completed.length
        )
      : 0;

  if (completed.length === 0 && responses.every((r) => r.status === "pending"))
    return null;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-zinc-800/80 px-3 py-2 text-xs text-zinc-400 sm:gap-4 sm:px-5">
      <span className="flex items-center gap-1.5">
        <Hash className="h-3.5 w-3.5" />
        {completed.length}/{responses.length} complete
      </span>
      {totalTokens > 0 && (
        <span className="flex items-center gap-1.5">
          <Coins className="h-3.5 w-3.5" />
          {totalTokens.toLocaleString()} tokens · {formatCost(totalCost)}
        </span>
      )}
      {avgTime > 0 && (
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          avg {formatMs(avgTime)}
        </span>
      )}
    </div>
  );
}
