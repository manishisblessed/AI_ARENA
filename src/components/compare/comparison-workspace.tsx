"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { GitCompare, LayoutGrid } from "lucide-react";
import { ComparisonMetricsBar } from "@/components/compare/comparison-metrics-bar";
import { DiffView } from "@/components/compare/diff-view";
import {
  JudgePanel,
  type JudgementData,
} from "@/components/compare/judge-panel";
import { ResponseColumns } from "@/components/compare/response-columns";
import {
  ThreadHistory,
  type ThreadTurnData,
} from "@/components/compare/thread-history";
import { FollowUpComposer } from "@/components/compare/follow-up-composer";
import { ExportButton } from "@/components/compare/export-button";
import { ShareButton } from "@/components/compare/share-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useComparisonStream } from "@/hooks/use-comparison-stream";
import { useSubscription } from "@/hooks/use-subscription";
import { useComparisonStore } from "@/stores/comparison.store";

type Tab = "responses" | "diff";

interface ModelResponseData {
  id: string;
  provider: string;
  model: string;
  response?: string | null;
  error?: string | null;
  status?: string;
  responseTime?: number | null;
  tokenUsage?: number | null;
  cost?: unknown;
}

interface ComparisonWorkspaceProps {
  comparisonId: string;
  shareToken?: string;
  readOnly?: boolean;
  initialData?: {
    comparison: {
      id: string;
      status: string;
      shareToken?: string | null;
      isPublic?: boolean;
      prompt: { content: string };
      modelResponses: ModelResponseData[];
      aiJudgement?: JudgementData | null;
      manualSelection?: {
        provider: string;
        model: string;
      } | null;
    };
  };
}

export function ComparisonWorkspace({
  comparisonId,
  shareToken,
  readOnly = false,
  initialData,
}: ComparisonWorkspaceProps) {
  const [tab, setTab] = useState<Tab>("responses");
  const [judgeLoading, setJudgeLoading] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: sub } = useSubscription();
  const canUseJudge = sub?.limits.aiJudge ?? false;
  const canExport = sub?.limits.exports ?? false;
  const { start, stop } = useComparisonStream();
  const streamStartedRef = useRef(false);
  const latestTurnRef = useRef<HTMLDivElement>(null);
  const scrolledForRef = useRef<string | null>(null);

  const {
    prompt,
    responses,
    comparisonStatus,
    setPrompt,
    initResponses,
    setComparisonId,
    setComparisonStatus,
    hydrateResponse,
    reset,
  } = useComparisonStore();

  const { data, isLoading } = useQuery({
    queryKey: ["comparison", comparisonId],
    queryFn: async () => {
      const url =
        readOnly && shareToken
          ? `/api/comparisons/shared/${shareToken}`
          : `/api/comparisons/${comparisonId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load comparison");
      return res.json();
    },
    initialData,
    enabled: readOnly ? false : true,
  });

  const comparison = data?.comparison;
  const judgement = comparison?.aiJudgement as JudgementData | null | undefined;
  const manualSelection = comparison?.manualSelection;

  const { data: threadData } = useQuery({
    queryKey: ["thread", comparisonId],
    queryFn: async () => {
      const res = await fetch(`/api/comparisons/${comparisonId}/thread`);
      if (!res.ok) throw new Error("Failed to load thread");
      return res.json() as Promise<{ thread: ThreadTurnData[] }>;
    },
    enabled: !readOnly,
  });

  const historyTurns = useMemo(
    () => (threadData?.thread ?? []).filter((t) => t.id !== comparisonId),
    [threadData, comparisonId]
  );

  const shareUrl = comparison?.shareToken
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/compare/shared/${comparison.shareToken}`
    : null;

  useEffect(() => {
    if (readOnly) return;
    if (useComparisonStore.getState().comparisonId !== comparisonId) {
      reset();
      setComparisonId(comparisonId);
    }
    return () => stop();
  }, [comparisonId, setComparisonId, stop, readOnly, reset]);

  useEffect(() => {
    if (!comparison) return;
    if (!prompt) setPrompt(comparison.prompt.content);

    if (Object.keys(responses).length === 0) {
      initResponses(
        comparison.modelResponses.map((r: ModelResponseData) => ({
          id: r.id,
          provider: r.provider,
          model: r.model,
        }))
      );

      for (const r of comparison.modelResponses) {
        if (r.status === "completed" && r.response) {
          hydrateResponse(r.id, {
            content: r.response,
            status: "completed",
            metrics: {
              responseTimeMs: r.responseTime ?? 0,
              tokenUsage: r.tokenUsage ?? 0,
              cost: Number(r.cost ?? 0),
            },
          });
        } else if (r.status === "failed" && r.error) {
          hydrateResponse(r.id, {
            content: "",
            status: "failed",
            error: r.error,
          });
        }
      }
    }

    if (
      !readOnly &&
      (comparison.status === "PENDING" || comparison.status === "RUNNING")
    ) {
      if (!streamStartedRef.current) {
        streamStartedRef.current = true;
        start(comparisonId);
      }
    } else {
      setComparisonStatus(comparison.status);
    }
  }, [
    comparison,
    comparisonId,
    prompt,
    responses,
    initResponses,
    setPrompt,
    start,
    setComparisonStatus,
    hydrateResponse,
    readOnly,
  ]);

  // On a follow-up turn we navigate to a fresh comparison page that loads
  // scrolled at the very top (above the prior turns). Bring the latest turn
  // into view once, so the new answer is in front of the user instead of
  // forcing them to scroll down manually.
  useEffect(() => {
    if (historyTurns.length === 0) return;
    if (scrolledForRef.current === comparisonId) return;
    const raf = requestAnimationFrame(() => {
      latestTurnRef.current?.scrollIntoView({ block: "start" });
      scrolledForRef.current = comparisonId;
    });
    return () => cancelAnimationFrame(raf);
  }, [historyTurns.length, comparisonId]);

  const responseList = useMemo(() => Object.values(responses), [responses]);

  const completedCount = responseList.filter(
    (r) => r.status === "completed"
  ).length;

  const diffOptions = useMemo(
    () =>
      responseList
        .filter((r) => r.status === "completed")
        .map((r) => ({
          id: r.responseId,
          label: `${r.provider} / ${r.model}`,
        })),
    [responseList]
  );

  const runJudge = useCallback(async () => {
    setJudgeLoading(true);
    try {
      const res = await fetch(`/api/comparisons/${comparisonId}/judge`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error ?? "Judge failed");
        if (err.upgradeRequired) {
          toast.info("AI Judge requires Pro or Agency");
        }
        return;
      }
      toast.success("AI Judge completed");
      queryClient.invalidateQueries({ queryKey: ["comparison", comparisonId] });
    } catch {
      toast.error("Something went wrong");
    } finally {
      setJudgeLoading(false);
    }
  }, [comparisonId, queryClient]);

  const pickWinner = useCallback(
    async (provider: string, model: string) => {
      try {
        const res = await fetch(`/api/comparisons/${comparisonId}/winner`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provider, model }),
        });
        if (!res.ok) {
          const err = await res.json();
          toast.error(err.error ?? "Failed to save selection");
          return;
        }
        toast.success("Winner saved");
        queryClient.invalidateQueries({ queryKey: ["comparison", comparisonId] });
      } catch {
        toast.error("Something went wrong");
      }
    },
    [comparisonId, queryClient]
  );

  const handleContinue = useCallback(
    async (followUpPrompt: string) => {
      try {
        const res = await fetch(
          `/api/comparisons/${comparisonId}/continue`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: followUpPrompt }),
          }
        );
        if (!res.ok) {
          const err = await res.json();
          toast.error(err.error ?? "Failed to continue conversation");
          if (err.upgradeRequired) {
            toast.info("Upgrade your plan for higher limits", {
              action: {
                label: "View plans",
                onClick: () => router.push("/billing"),
              },
            });
          }
          return;
        }
        const { comparison: created } = await res.json();
        router.push(`/compare/${created.id}`);
      } catch {
        toast.error("Something went wrong");
      }
    },
    [comparisonId, router]
  );

  const hasActiveResponses = responseList.some(
    (r) => r.status === "pending" || r.status === "streaming"
  );

  const displayPrompt = prompt || comparison?.prompt?.content || "";

  const isJudgeWinner = (provider: string, model: string) =>
    judgement?.winnerProvider === provider && judgement?.winnerModel === model;

  const isManualWinner = (provider: string, model: string) =>
    manualSelection?.provider === provider &&
    manualSelection?.model === model;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="shrink-0 border-b border-zinc-800/80 px-3 py-2.5 sm:px-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
          <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center md:gap-4">
            <div className="min-w-0">
              <h1 className="text-base font-semibold text-zinc-100">
                {readOnly ? "Shared Comparison" : "Comparison"}
              </h1>
              <p className="truncate text-xs text-zinc-500">
                {displayPrompt}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button
                size="sm"
                variant={tab === "responses" ? "default" : "ghost"}
                onClick={() => setTab("responses")}
                className="h-7 px-2.5 text-xs"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Responses
              </Button>
              <Button
                size="sm"
                variant={tab === "diff" ? "default" : "ghost"}
                onClick={() => setTab("diff")}
                disabled={readOnly || completedCount < 2}
                className="h-7 px-2.5 text-xs"
              >
                <GitCompare className="h-3.5 w-3.5" />
                Diff
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {comparisonStatus && (
              <Badge variant="secondary">{comparisonStatus}</Badge>
            )}
            {readOnly && <Badge variant="secondary">Read-only</Badge>}
            {!readOnly && (
              <>
                <ExportButton
                  comparisonId={comparisonId}
                  canExport={canExport}
                />
                <ShareButton
                  comparisonId={comparisonId}
                  existingShareUrl={shareUrl}
                />
              </>
            )}
          </div>
        </div>
      </header>

      {!readOnly && tab === "responses" && (judgement || completedCount >= 2) && (
        <JudgePanel
          judgement={judgement ?? null}
          isLoading={judgeLoading}
          onRunJudge={runJudge}
          canJudge={completedCount >= 2 && !judgement && canUseJudge}
        />
      )}

      {readOnly && judgement && tab === "responses" && (
        <JudgePanel
          judgement={judgement}
          isLoading={false}
          onRunJudge={() => {}}
          canJudge={false}
        />
      )}

      <ComparisonMetricsBar responses={responseList} />

      <div className="flex flex-1 flex-col overflow-hidden">
        {tab === "diff" ? (
          <div className="h-full overflow-y-auto p-3 sm:p-6">
            <DiffView comparisonId={comparisonId} responses={diffOptions} />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              {historyTurns.length > 0 && (
                <div className="border-b border-zinc-800/60 p-3 sm:p-4">
                  <ThreadHistory turns={historyTurns} />
                </div>
              )}
              <div ref={latestTurnRef} className="relative p-3 sm:p-4">
                {historyTurns.length > 0 && (
                  <p className="mb-3 pl-1 text-[11px] font-medium uppercase tracking-wide text-violet-400">
                    Latest turn
                  </p>
                )}
                <ResponseColumns
                  responses={responseList}
                  isLoading={isLoading}
                  readOnly={!!readOnly}
                  isManualWinner={isManualWinner}
                  isJudgeWinner={isJudgeWinner}
                  onPickWinner={readOnly ? undefined : pickWinner}
                />
              </div>
            </div>
            {!readOnly && (
              <FollowUpComposer
                onSend={handleContinue}
                disabled={hasActiveResponses}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
