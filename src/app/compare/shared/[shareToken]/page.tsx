import Link from "next/link";
import { notFound } from "next/navigation";
import { Zap } from "lucide-react";
import { ComparisonWorkspace } from "@/components/compare/comparison-workspace";
import { shareService } from "@/server/services/share.service";
import { Button } from "@/components/ui/button";

type PageProps = { params: Promise<{ shareToken: string }> };

export default async function SharedComparisonPage({ params }: PageProps) {
  const { shareToken } = await params;

  let comparison;
  try {
    comparison = await shareService.getPublicComparison(shareToken);
  } catch {
    notFound();
  }

  const serialized = {
    comparison: {
      id: comparison.id,
      status: comparison.status,
      shareToken: comparison.shareToken,
      isPublic: comparison.isPublic,
      prompt: comparison.prompt,
      modelResponses: comparison.modelResponses.map((r) => ({
        id: r.id,
        provider: r.provider,
        model: r.model,
        response: r.response,
        error: r.error,
        status: r.status,
        responseTime: r.responseTime,
        tokenUsage: r.tokenUsage,
        cost: r.cost ? Number(r.cost) : null,
      })),
      aiJudgement: comparison.aiJudgement
        ? {
            winnerProvider: comparison.aiJudgement.winnerProvider,
            winnerModel: comparison.aiJudgement.winnerModel,
            score: Number(comparison.aiJudgement.score),
            reasoning: comparison.aiJudgement.reasoning,
            rankings: comparison.aiJudgement.rankings as Array<{
              provider: string;
              model: string;
              score: number;
            }>,
            judgeModel: comparison.aiJudgement.judgeModel,
          }
        : null,
      manualSelection: comparison.manualSelection,
    },
  };

  return (
    <div className="flex h-screen flex-col bg-zinc-950">
      <header className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-zinc-100">AI Arena</span>
        </Link>
        <Button variant="outline" size="sm" asChild>
          <Link href="/register">Try AI Arena</Link>
        </Button>
      </header>
      <div className="flex-1 overflow-hidden">
        <ComparisonWorkspace
          comparisonId={comparison.id}
          shareToken={shareToken}
          readOnly
          initialData={serialized}
        />
      </div>
    </div>
  );
}
