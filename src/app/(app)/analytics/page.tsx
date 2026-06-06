"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Coins, Hash, Clock, Zap } from "lucide-react";
import { AnalyticsCharts } from "@/components/analytics/analytics-charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { formatCost, formatMs } from "@/lib/utils";

export default function AnalyticsPage() {
  const { data: workspaces } = useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await fetch("/api/workspaces");
      const json = await res.json();
      return json.workspaces as Array<{ id: string; name: string }>;
    },
  });

  const workspaceId = workspaces?.[0]?.id;

  const { data, isLoading } = useQuery({
    queryKey: ["analytics", workspaceId],
    enabled: !!workspaceId,
    queryFn: async () => {
      const res = await fetch(`/api/analytics?workspaceId=${workspaceId}`);
      if (!res.ok) throw new Error("Failed to load analytics");
      return res.json();
    },
  });

  const analytics = data?.analytics;
  const overview = analytics?.overview;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <PageHeader
          title="Analytics"
          description="Usage insights and performance metrics"
        />

        {isLoading && (
          <div className="mt-8 grid gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        )}

        {overview && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-1.5 text-sm font-medium text-zinc-400">
                  <BarChart3 className="h-3.5 w-3.5" />
                  Comparisons
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {overview.comparisonCount}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-1.5 text-sm font-medium text-zinc-400">
                  <Hash className="h-3.5 w-3.5" />
                  Tokens
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {overview.totalTokens.toLocaleString()}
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
                  {formatCost(overview.totalCost)}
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
                  {overview.avgResponseTimeMs
                    ? formatMs(overview.avgResponseTimeMs)
                    : "—"}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {!isLoading && overview && overview.comparisonCount === 0 && (
          <EmptyState
            icon={BarChart3}
            className="mt-8"
            title="No analytics yet"
            description="Run a comparison to start tracking tokens, cost, and model usage."
            action={{ label: "New comparison", href: "/compare/new" }}
          />
        )}

        {analytics?.upgradeRequired && (
          <Card className="mt-8 border-violet-500/30 bg-violet-500/5">
            <CardContent className="flex flex-col items-center gap-4 p-10 text-center sm:flex-row sm:text-left">
              <div className="rounded-xl bg-violet-500/15 p-4">
                <Zap className="h-8 w-8 text-violet-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-zinc-100">
                  Unlock advanced analytics
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Interactive charts, monthly trends, provider breakdown, and
                  model rankings are available on Pro and Agency plans.
                </p>
              </div>
              <Button asChild>
                <Link href="/billing">Upgrade to Pro</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {analytics?.advanced && (
          <div className="mt-8">
            {analytics.advanced.monthly && (
              <p className="mb-4 text-sm text-zinc-500">
                Last 30 days: {analytics.advanced.monthly.comparisons}{" "}
                comparisons ·{" "}
                {analytics.advanced.monthly.tokens.toLocaleString()} tokens ·{" "}
                {formatCost(analytics.advanced.monthly.cost)} estimated cost
              </p>
            )}
            <AnalyticsCharts
              dailyActivity={analytics.advanced.dailyActivity}
              providerUsage={analytics.advanced.providerUsage}
              modelUsage={analytics.advanced.modelUsage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
