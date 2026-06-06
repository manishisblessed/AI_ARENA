import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCost, formatMs } from "@/lib/utils";
import { PROVIDER_META } from "@/config/providers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { workspaceRepository } from "@/server/repositories/workspace.repository";
import type { AIProviderId } from "@/server/providers/types";
import { Sparkles, History, Users, Zap, Clock, Coins } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id;

  const workspaces = userId
    ? await workspaceRepository.listForUser(userId)
    : [];
  const primaryWorkspace = workspaces[0];

  const [workspaceCount, metrics] = userId
    ? await Promise.all([
        db.workspaceMember.count({ where: { userId } }),
        primaryWorkspace
          ? comparisonRepository.getMetricsForWorkspace(
              primaryWorkspace.id,
              userId
            )
          : Promise.resolve(null),
      ])
    : [0, null];

  const providerName =
    metrics?.mostUsedProvider &&
    PROVIDER_META[metrics.mostUsedProvider as AIProviderId]?.name;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-2xl font-bold text-zinc-100">
          Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}
        </h1>
        <p className="mt-2 text-zinc-500">
          Compare GPT, Claude, Gemini & Grok side-by-side
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">
                Comparisons
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {metrics?.comparisonCount ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-1.5 text-sm font-medium text-zinc-400">
                <Coins className="h-3.5 w-3.5" />
                Total cost
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatCost(metrics?.totalCost ?? 0)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">
                Tokens used
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {(metrics?.totalTokens ?? 0).toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-1.5 text-sm font-medium text-zinc-400">
                <Clock className="h-3.5 w-3.5" />
                Avg response
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {metrics?.avgResponseTimeMs
                  ? formatMs(metrics.avgResponseTimeMs)
                  : "—"}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">
                Workspaces
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{workspaceCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">
                Providers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">4</p>
              <p className="text-xs text-zinc-500">All major models</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">
                Top model
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="truncate text-lg font-bold">
                {metrics?.mostUsedModel ?? "—"}
              </p>
              {providerName && (
                <p className="text-xs text-zinc-500">{providerName}</p>
              )}
            </CardContent>
          </Card>
        </div>

        {metrics && metrics.providerBreakdown.length > 0 && (
          <Card className="mt-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">
                Usage by provider
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {metrics.providerBreakdown.map(({ provider, count }) => (
                  <div
                    key={provider}
                    className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 px-3 py-2"
                  >
                    <span className="text-sm font-medium text-zinc-300">
                      {PROVIDER_META[provider as AIProviderId]?.name ??
                        provider}
                    </span>
                    <span className="text-xs text-zinc-500">{count} runs</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <Link href="/compare/new">
            <Card className="cursor-pointer transition-colors hover:border-violet-500/40">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-xl bg-violet-500/15 p-3">
                  <Sparkles className="h-6 w-6 text-violet-400" />
                </div>
                <div>
                  <p className="font-semibold">New Comparison</p>
                  <p className="text-sm text-zinc-500">Up to 4 models</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/history">
            <Card className="cursor-pointer transition-colors hover:border-zinc-700">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-xl bg-zinc-800 p-3">
                  <History className="h-6 w-6 text-zinc-400" />
                </div>
                <div>
                  <p className="font-semibold">History</p>
                  <p className="text-sm text-zinc-500">Search & filter</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/workspaces">
            <Card className="cursor-pointer transition-colors hover:border-zinc-700">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-xl bg-zinc-800 p-3">
                  <Users className="h-6 w-6 text-zinc-400" />
                </div>
                <div>
                  <p className="font-semibold">Workspaces</p>
                  <p className="text-sm text-zinc-500">Manage teams</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {(metrics?.comparisonCount ?? 0) === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-violet-500/30 bg-violet-500/5 px-6 py-8 text-center">
            <p className="font-medium text-zinc-200">Start your first comparison</p>
            <p className="mt-2 text-sm text-zinc-500">
              Compare up to 4 AI models with live streaming in one click.
            </p>
            <Button className="mt-4" size="lg" asChild>
              <Link href="/compare/new">
                <Sparkles className="h-5 w-5" />
                New Comparison
              </Link>
            </Button>
          </div>
        )}

        <div className="mt-10">
          <Button size="lg" asChild>
            <Link href="/compare/new">
              <Zap className="h-5 w-5" />
              Start Comparing
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
