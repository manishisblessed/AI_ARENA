"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Gavel, Loader2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProviderIcon } from "@/components/compare/provider-icon";
import { cn } from "@/lib/utils";

export interface JudgementData {
  winnerProvider: string;
  winnerModel: string;
  score: number | string;
  reasoning: string;
  rankings: Array<{
    provider: string;
    model: string;
    score: number;
  }>;
  judgeModel?: string;
}

interface JudgePanelProps {
  judgement: JudgementData | null;
  isLoading: boolean;
  onRunJudge: () => void;
  canJudge: boolean;
}

export function JudgePanel({
  judgement,
  isLoading,
  onRunJudge,
  canJudge,
}: JudgePanelProps) {
  const score = judgement ? Number(judgement.score) : 0;

  return (
    <div className="border-b border-zinc-800/80 bg-zinc-900/40 px-3 py-2.5 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
            <Gavel className="h-3.5 w-3.5 text-violet-400" />
            AI Judge
          </h2>
          <p className="hidden text-[11px] text-zinc-500 sm:block">
            Evaluates accuracy, completeness, structure, helpfulness & creativity
          </p>
        </div>
        {!judgement && canJudge && (
          <Button size="sm" onClick={onRunJudge} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Evaluating…
              </>
            ) : (
              <>
                <Gavel className="h-4 w-4" />
                Determine Best Response
              </>
            )}
          </Button>
        )}
        {!judgement && !canJudge && (
          <Button size="sm" variant="outline" asChild>
            <Link href="/billing">Upgrade for AI Judge</Link>
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-3 flex items-center gap-3 rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-2"
          >
            <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
            <p className="text-sm text-violet-200">
              Analyzing all responses…
            </p>
          </motion.div>
        )}

        {judgement && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 grid gap-3 md:grid-cols-[1fr_240px]"
          >
            <Card className="border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-indigo-500/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20">
                    <Trophy className="h-5 w-5 text-amber-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-violet-300">
                      Winner
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <ProviderIcon
                        provider={judgement.winnerProvider}
                        size="sm"
                      />
                      <span className="font-semibold text-zinc-100">
                        {judgement.winnerModel}
                      </span>
                      <Badge variant="success">{score.toFixed(1)}/10</Badge>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {judgement.reasoning}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-500">Leaderboard</p>
              {[...judgement.rankings]
                .sort((a, b) => b.score - a.score)
                .map((entry, i) => (
                  <div
                    key={`${entry.provider}-${entry.model}`}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-3 py-2",
                      entry.provider === judgement.winnerProvider &&
                        entry.model === judgement.winnerModel
                        ? "border-violet-500/40 bg-violet-500/10"
                        : "border-zinc-800 bg-zinc-900/50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-4 text-xs text-zinc-600">
                        {i + 1}
                      </span>
                      <ProviderIcon provider={entry.provider} size="sm" />
                      <span className="truncate text-xs text-zinc-300">
                        {entry.model}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-zinc-400">
                      {entry.score.toFixed(1)}
                    </span>
                  </div>
                ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
