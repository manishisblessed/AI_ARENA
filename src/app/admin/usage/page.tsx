"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCost } from "@/lib/utils";

interface UsageData {
  providerBreakdown: {
    provider: string;
    name: string;
    count: number;
    tokens: number;
    cost: number;
  }[];
  topUsersByCost: {
    userId: string;
    email: string;
    name: string | null;
    totalCost: number;
  }[];
}

export default function AdminUsagePage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-usage"],
    queryFn: async () => {
      const res = await fetch("/api/admin/usage?days=30");
      if (!res.ok) throw new Error("Failed to load usage");
      const json = await res.json();
      return json.usage as UsageData;
    },
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          title="AI usage"
          description="Platform-wide model usage, cost, and top users (30 days)"
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-4 w-4 text-violet-400" />
                By provider
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              {data?.providerBreakdown.map((p) => (
                <div
                  key={p.provider}
                  className="flex justify-between rounded-lg border border-zinc-800/80 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-zinc-200">{p.name}</p>
                    <p className="text-xs text-zinc-600">
                      {p.count} responses · {p.tokens.toLocaleString()} tokens
                    </p>
                  </div>
                  <p className="font-medium text-zinc-300">
                    {formatCost(p.cost)}
                  </p>
                </div>
              ))}
              {!isLoading && data?.providerBreakdown.length === 0 && (
                <p className="text-sm text-zinc-600">No usage data yet</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top users by cost</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              {data?.topUsersByCost.map((u, i) => (
                <div
                  key={u.userId}
                  className="flex justify-between rounded-lg border border-zinc-800/80 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-zinc-200">
                      #{i + 1} {u.name ?? u.email}
                    </p>
                    <p className="text-xs text-zinc-600">{u.email}</p>
                  </div>
                  <p className="font-medium text-zinc-300">
                    {formatCost(u.totalCost)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
