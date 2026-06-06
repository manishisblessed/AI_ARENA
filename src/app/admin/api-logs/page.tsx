"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ApiLog {
  id: string;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number | null;
  rateLimited: boolean;
  createdAt: string;
  user: { email: string; name: string | null } | null;
}

export default function AdminApiLogsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-api-logs"],
    queryFn: async () => {
      const res = await fetch("/api/admin/api-logs?limit=80");
      if (!res.ok) throw new Error("Failed to load API logs");
      return res.json() as Promise<{
        items: ApiLog[];
        total: number;
        stats24h: {
          total: number;
          rateLimited: number;
          avgDurationMs: number;
          topPaths: { path: string; count: number }[];
        };
      }>;
    },
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <PageHeader
          title="API logs"
          description="REST API traffic and rate-limit events (last 24h summary)"
        />

        {data?.stats24h && (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-zinc-500">Requests (24h)</p>
                <p className="text-2xl font-bold">{data.stats24h.total}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-zinc-500">Rate limited</p>
                <p className="text-2xl font-bold text-amber-400">
                  {data.stats24h.rateLimited}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-zinc-500">Avg duration</p>
                <p className="text-2xl font-bold">
                  {data.stats24h.avgDurationMs}ms
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {data?.stats24h.topPaths && data.stats24h.topPaths.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base">Top paths (24h)</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {data.stats24h.topPaths.map((p) => (
                <Badge key={p.path} variant="secondary">
                  {p.path}: {p.count}
                </Badge>
              ))}
            </CardContent>
          </Card>
        )}

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4" />
              Recent requests
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {isLoading &&
              Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            {data?.items.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800/80 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-mono text-zinc-300">
                    <span className="text-violet-400">{log.method}</span>{" "}
                    {log.path}
                  </p>
                  <p className="text-xs text-zinc-600">
                    {log.user?.email ?? "anonymous"}
                    {log.durationMs != null ? ` · ${log.durationMs}ms` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {log.rateLimited && (
                    <Badge variant="error">429</Badge>
                  )}
                  <Badge
                    variant={
                      log.statusCode >= 400 ? "error" : "secondary"
                    }
                  >
                    {log.statusCode}
                  </Badge>
                  <span className="text-xs text-zinc-600">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
