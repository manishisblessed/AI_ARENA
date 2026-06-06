"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { GitCompare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { SemanticDiffResult, DiffSegment } from "@/server/services/diff.service";
import { cn } from "@/lib/utils";

interface ResponseOption {
  id: string;
  label: string;
}

interface DiffViewProps {
  comparisonId: string;
  responses: ResponseOption[];
}

function SegmentLine({ segment }: { segment: DiffSegment }) {
  const styles: Record<DiffSegment["type"], string> = {
    added: "bg-emerald-500/15 text-emerald-200 border-l-2 border-emerald-500",
    removed: "bg-rose-500/15 text-rose-200 border-l-2 border-rose-500 line-through",
    unchanged: "text-zinc-400",
    common: "bg-zinc-800/50 text-zinc-300 border-l-2 border-zinc-600",
    "unique-left": "bg-rose-500/10 text-rose-200 border-l-2 border-rose-400",
    "unique-right": "bg-emerald-500/10 text-emerald-200 border-l-2 border-emerald-400",
  };

  return (
    <div className={cn("rounded-r-lg px-3 py-1.5 text-sm", styles[segment.type])}>
      {segment.content || "\u00a0"}
    </div>
  );
}

function DiffColumn({
  title,
  segments,
}: {
  title: string;
  segments: DiffSegment[];
}) {
  return (
    <div className="flex-1 min-w-0">
      <p className="mb-2 text-xs font-medium text-zinc-500">{title}</p>
      <div className="space-y-1 max-h-96 overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-950/50 p-2">
        {segments.map((seg, i) => (
          <SegmentLine key={i} segment={seg} />
        ))}
      </div>
    </div>
  );
}

export function DiffView({ comparisonId, responses }: DiffViewProps) {
  const completed = responses.filter((r) => r.id);
  const [leftId, setLeftId] = useState(completed[0]?.id ?? "");
  const [rightId, setRightId] = useState(completed[1]?.id ?? "");
  const [sideBySide, setSideBySide] = useState(true);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["diff", comparisonId, leftId, rightId],
    enabled: Boolean(leftId && rightId && leftId !== rightId),
    queryFn: async () => {
      const params = new URLSearchParams({
        leftResponseId: leftId,
        rightResponseId: rightId,
      });
      const res = await fetch(
        `/api/comparisons/${comparisonId}/diff?${params}`
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to load diff");
      }
      const json = await res.json();
      return json.diff as SemanticDiffResult;
    },
  });

  if (completed.length < 2) {
    return (
      <p className="text-sm text-zinc-500">
        Need at least 2 completed responses to compare diffs.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <div className="space-y-2">
          <Label>Left</Label>
          <Select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {completed.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Right</Label>
          <Select
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
          >
            {completed.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => refetch()}
          disabled={leftId === rightId || isFetching}
        >
          {isFetching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <GitCompare className="h-4 w-4" />
          )}
          Compare
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setSideBySide((v) => !v)}
        >
          {sideBySide ? "Unified view" : "Side by side"}
        </Button>
      </div>

      {leftId === rightId && (
        <p className="text-sm text-amber-400">Select two different responses.</p>
      )}

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Computing semantic diff…
        </div>
      )}

      {data && (
        <>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="rounded-lg bg-emerald-500/10 px-2 py-1 text-emerald-300">
              +{data.summary.addedCount} added
            </span>
            <span className="rounded-lg bg-rose-500/10 px-2 py-1 text-rose-300">
              −{data.summary.removedCount} removed
            </span>
            <span className="rounded-lg bg-zinc-800 px-2 py-1 text-zinc-400">
              {data.summary.commonCount} common
            </span>
            <span className="rounded-lg bg-zinc-800 px-2 py-1 text-zinc-400">
              {data.summary.uniqueLeftCount} unique left ·{" "}
              {data.summary.uniqueRightCount} unique right
            </span>
          </div>

          {sideBySide ? (
            <div className="flex flex-col gap-4 md:flex-row">
              <DiffColumn title={data.leftLabel} segments={data.leftBlocks} />
              <DiffColumn title={data.rightLabel} segments={data.rightBlocks} />
            </div>
          ) : (
            <div className="max-h-96 space-y-1 overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-950/50 p-2">
              {data.segments.map((seg, i) => (
                <SegmentLine key={i} segment={seg} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
