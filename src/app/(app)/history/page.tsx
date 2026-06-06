"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  HistoryFilters,
  type HistoryFiltersState,
} from "@/components/history/history-filters";
import { ProviderIcon } from "@/components/compare/provider-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { History as HistoryIcon } from "lucide-react";

interface ComparisonItem {
  id: string;
  status: string;
  createdAt: string;
  prompt: { content: string };
  modelResponses: Array<{
    provider: string;
    model: string;
    tokenUsage?: number | null;
    cost?: unknown;
  }>;
}

const emptyFilters: HistoryFiltersState = {
  search: "",
  provider: "",
  model: "",
  from: "",
  to: "",
};

function buildHistoryUrl(
  workspaceId: string,
  page: number,
  filters: HistoryFiltersState
) {
  const params = new URLSearchParams({
    workspaceId,
    page: String(page),
    limit: "20",
  });
  if (filters.search) params.set("search", filters.search);
  if (filters.provider) params.set("provider", filters.provider);
  if (filters.model) params.set("model", filters.model);
  if (filters.from) params.set("from", new Date(filters.from).toISOString());
  if (filters.to) {
    const end = new Date(filters.to);
    end.setHours(23, 59, 59, 999);
    params.set("to", end.toISOString());
  }
  return `/api/history?${params}`;
}

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<HistoryFiltersState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<HistoryFiltersState>(emptyFilters);

  const { data: workspaces } = useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await fetch("/api/workspaces");
      const json = await res.json();
      return json.workspaces as Array<{ id: string; name: string }>;
    },
  });

  const workspaceId = workspaces?.[0]?.id;

  const historyUrl = useMemo(
    () =>
      workspaceId
        ? buildHistoryUrl(workspaceId, page, appliedFilters)
        : null,
    [workspaceId, page, appliedFilters]
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["history", historyUrl],
    enabled: !!historyUrl,
    queryFn: async () => {
      const res = await fetch(historyUrl!);
      if (!res.ok) throw new Error("Failed to load history");
      return res.json() as Promise<{
        comparisons: ComparisonItem[];
        pagination: {
          page: number;
          total: number;
          totalPages: number;
        };
      }>;
    },
  });

  const applyFilters = useCallback(() => {
    setAppliedFilters(filters);
    setPage(1);
  }, [filters]);

  const clearFilters = useCallback(() => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setPage(1);
  }, []);

  const totalCost = (item: ComparisonItem) =>
    item.modelResponses.reduce((sum, r) => sum + Number(r.cost ?? 0), 0);

  const totalTokens = (item: ComparisonItem) =>
    item.modelResponses.reduce((sum, r) => sum + (r.tokenUsage ?? 0), 0);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          title="History"
          description="Search and filter past comparisons"
        />

        <div className="mt-6">
          <HistoryFilters
            filters={filters}
            onChange={setFilters}
            onApply={applyFilters}
            onClear={clearFilters}
          />
        </div>

        <div className="mt-8 space-y-3">
          {(isLoading || isFetching) &&
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}

          {!isLoading &&
            data?.comparisons.map((item) => (
              <Link key={item.id} href={`/compare/${item.id}`}>
                <Card className="transition-colors hover:border-violet-500/30">
                  <CardContent className="p-5">
                    <p className="line-clamp-2 text-sm text-zinc-300">
                      {item.prompt.content}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{item.status}</Badge>
                      <div className="flex -space-x-1">
                        {[
                          ...new Set(
                            item.modelResponses.map((r) => r.provider)
                          ),
                        ].map((p) => (
                          <ProviderIcon
                            key={p}
                            provider={p}
                            size="sm"
                            className="ring-2 ring-zinc-900"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-zinc-600">
                        {item.modelResponses.length} models ·{" "}
                        {totalTokens(item).toLocaleString()} tokens · $
                        {totalCost(item).toFixed(4)} ·{" "}
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}

          {!isLoading && data?.comparisons.length === 0 && (
            <div className="space-y-4">
              <EmptyState
                icon={HistoryIcon}
                title={
                  appliedFilters.search ||
                  appliedFilters.provider ||
                  appliedFilters.from
                    ? "No matches found"
                    : "No comparisons yet"
                }
                description={
                  appliedFilters.search ||
                  appliedFilters.provider ||
                  appliedFilters.from
                    ? "Try adjusting your filters or clear them to see all history."
                    : "Run your first side-by-side comparison to see it here."
                }
                action={
                  appliedFilters.search ||
                  appliedFilters.provider ||
                  appliedFilters.from
                    ? undefined
                    : { label: "New comparison", href: "/compare/new" }
                }
              />
              {(appliedFilters.search ||
                appliedFilters.provider ||
                appliedFilters.from) && (
                <div className="flex justify-center">
                  <Button variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {data && data.pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-zinc-500">
              Page {data.pagination.page} of {data.pagination.totalPages} ·{" "}
              {data.pagination.total} total
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
