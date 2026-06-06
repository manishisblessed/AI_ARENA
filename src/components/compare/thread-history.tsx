"use client";

import { MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProviderIcon } from "@/components/compare/provider-icon";
import { PROVIDER_META } from "@/config/providers";
import { formatCost, formatMs, friendlyProviderError } from "@/lib/utils";
import type { AIProviderId } from "@/server/providers/types";

export interface ThreadTurnData {
  id: string;
  prompt: { content: string };
  modelResponses: Array<{
    id: string;
    provider: string;
    model: string;
    response?: string | null;
    error?: string | null;
    status?: string;
    responseTime?: number | null;
    tokenUsage?: number | null;
    cost?: unknown;
  }>;
}

export function ThreadHistory({ turns }: { turns: ThreadTurnData[] }) {
  if (turns.length === 0) return null;

  return (
    <div className="space-y-6">
      {turns.map((turn, idx) => (
        <div key={turn.id} className="space-y-3">
          <div className="flex items-start gap-2">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-300">
              <MessageSquare className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                Turn {idx + 1}
              </p>
              <p className="whitespace-pre-wrap break-words text-sm text-zinc-200">
                {turn.prompt.content}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 pl-8 sm:grid-cols-2 lg:grid-cols-3">
            {turn.modelResponses.map((r) => {
              const meta = PROVIDER_META[r.provider as AIProviderId];
              const failed = r.status === "failed" || (!!r.error && !r.response);
              return (
                <Card key={r.id} className="flex flex-col overflow-hidden">
                  <div className="flex items-center gap-2 border-b border-zinc-800/80 px-3 py-2">
                    <ProviderIcon provider={r.provider} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-zinc-200">
                        {r.model}
                      </p>
                      <p className="truncate text-[10px] text-zinc-500">
                        {meta?.name ?? r.provider}
                      </p>
                    </div>
                  </div>
                  <div className="max-h-48 overflow-y-auto px-3 py-2">
                    {failed ? (
                      <p className="text-xs text-rose-300">
                        {friendlyProviderError(r.error)}
                      </p>
                    ) : (
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-400">
                        {r.response}
                      </p>
                    )}
                  </div>
                  {!failed && (r.responseTime || r.tokenUsage) && (
                    <div className="flex flex-wrap gap-1.5 border-t border-zinc-800/80 px-3 py-1.5 text-[10px] text-zinc-500">
                      <span>{formatMs(r.responseTime ?? 0)}</span>
                      <span>·</span>
                      <span>{r.tokenUsage ?? 0} tok</span>
                      <span>·</span>
                      <span>{formatCost(Number(r.cost ?? 0))}</span>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
