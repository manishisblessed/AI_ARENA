"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Check, Copy, Crown, Loader2 } from "lucide-react";
import { memo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCost, formatMs, friendlyProviderError } from "@/lib/utils";
import { ProviderIcon } from "@/components/compare/provider-icon";
import { PROVIDER_META } from "@/config/providers";
import type { AIProviderId } from "@/server/providers/types";
import type { StreamedResponse } from "@/stores/comparison.store";
import { cn } from "@/lib/utils";

interface ResponseColumnProps {
  response: StreamedResponse;
  isWinner?: boolean;
  isJudgeWinner?: boolean;
  onPickWinner?: (provider: string, model: string) => void;
  readOnly?: boolean;
}

function ResponseColumnBase({
  response,
  isWinner,
  isJudgeWinner,
  onPickWinner,
  readOnly,
}: ResponseColumnProps) {
  const [copied, setCopied] = useState(false);
  const meta = PROVIDER_META[response.provider as AIProviderId];

  const copy = async () => {
    await navigator.clipboard.writeText(response.content);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const isLoading =
    response.status === "pending" || response.status === "streaming";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-full w-full flex-col md:min-w-[260px] md:flex-1"
    >
      <Card
        className={cn(
          "flex h-full flex-col overflow-hidden",
          (isWinner || isJudgeWinner) &&
            "ring-2 ring-amber-500/50 border-amber-500/30"
        )}
      >
        <CardHeader
          className={cn(
            "border-b border-zinc-800/80 bg-gradient-to-br p-4 pb-3",
            meta?.color ?? "from-zinc-800/30 to-zinc-900/30"
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3">
              <ProviderIcon provider={response.provider} size="sm" />
              <div>
                <CardTitle className="text-base">{response.model}</CardTitle>
                <p className="text-xs text-zinc-500">
                  {meta?.name ?? response.provider}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              {(isWinner || isJudgeWinner) && (
                <Badge variant="warning" className="gap-1">
                  <Crown className="h-3 w-3" />
                  {isJudgeWinner ? "AI Pick" : "Your Pick"}
                </Badge>
              )}
              <StatusBadge status={response.status} />
            </div>
          </div>
          {response.metrics && (
            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-zinc-400">
              <span>{formatMs(response.metrics.responseTimeMs)}</span>
              <span>·</span>
              <span>{response.metrics.tokenUsage} tokens</span>
              <span>·</span>
              <span>{formatCost(response.metrics.cost)}</span>
            </div>
          )}
        </CardHeader>
        <CardContent className="flex flex-1 flex-col p-0">
          <div className="flex-1 overflow-y-auto p-4">
            {response.status === "failed" ? (
              <FailedResponse error={response.error} />
            ) : isLoading && !response.content ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </div>
            ) : (
              <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                {response.content}
                {response.status === "streaming" && (
                  <span className="ml-0.5 inline-block h-4 w-1 animate-pulse bg-violet-400" />
                )}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-zinc-800/80 px-3 py-2">
            {isLoading ? (
              <span className="flex items-center gap-2 text-xs text-zinc-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Generating…
              </span>
            ) : (
              <span className="text-xs text-zinc-600">Ready</span>
            )}
            <div className="flex gap-1">
              {!readOnly &&
                onPickWinner &&
                response.status === "completed" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      onPickWinner(response.provider, response.model)
                    }
                    title="Pick as winner"
                    aria-label="Pick as winner"
                  >
                    <Crown className="h-4 w-4" />
                  </Button>
                )}
              <Button
                variant="ghost"
                size="sm"
                onClick={copy}
                disabled={!response.content}
                aria-label="Copy response"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export const ResponseColumn = memo(ResponseColumnBase);

function FailedResponse({ error }: { error?: string | null }) {
  const [showDetail, setShowDetail] = useState(false);
  const friendly = friendlyProviderError(error);

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-8 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/15">
        <AlertTriangle className="h-5 w-5 text-rose-400" />
      </div>
      <p className="text-sm text-rose-200">{friendly}</p>
      {error && error !== friendly && (
        <button
          type="button"
          onClick={() => setShowDetail((v) => !v)}
          className="text-xs text-zinc-500 underline-offset-2 hover:text-zinc-400 hover:underline"
        >
          {showDetail ? "Hide details" : "Show details"}
        </button>
      )}
      {showDetail && error && (
        <p className="max-w-full break-words rounded-lg bg-zinc-900/60 px-3 py-2 text-left text-xs text-zinc-500">
          {error}
        </p>
      )}
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: StreamedResponse["status"];
}) {
  const map = {
    pending: { label: "Waiting", variant: "secondary" as const },
    streaming: { label: "Live", variant: "default" as const },
    completed: { label: "Done", variant: "success" as const },
    failed: { label: "Error", variant: "error" as const },
  };
  const cfg = map[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
