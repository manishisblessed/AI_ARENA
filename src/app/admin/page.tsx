"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Users,
  UserPlus,
  GitCompare,
  AlertTriangle,
  Activity,
  Coins,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCost } from "@/lib/utils";

interface Stats {
  users: {
    total: number;
    active: number;
    suspended: number;
    admins: number;
    signupsToday: number;
  };
  comparisons: { today: number; total: number };
  plans: { plan: string; count: number }[];
  usage30d: {
    totalCost: number;
    totalTokens: number;
    responses: number;
    costAlert: boolean;
    costAlertThreshold: number;
  };
  api24h: {
    total: number;
    rateLimited: number;
    avgDurationMs: number;
  };
}

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin/stats");
      if (!res.ok) throw new Error("Failed to load stats");
      const json = await res.json();
      return json.stats as Stats;
    },
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <PageHeader
          title="Admin overview"
          description="Platform health, users, and usage at a glance"
        />

        {data?.usage30d.costAlert && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="text-sm font-medium text-amber-200">
                Cost alert — 30-day AI spend exceeds $
                {data.usage30d.costAlertThreshold}
              </p>
              <p className="text-xs text-amber-200/70">
                Current estimated spend: {formatCost(data.usage30d.totalCost)}
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            loading={isLoading}
            title="Total users"
            value={data?.users.total}
            icon={Users}
            sub={`${data?.users.active ?? 0} active · ${data?.users.suspended ?? 0} suspended`}
          />
          <StatCard
            loading={isLoading}
            title="Signups today"
            value={data?.users.signupsToday}
            icon={UserPlus}
          />
          <StatCard
            loading={isLoading}
            title="Comparisons today"
            value={data?.comparisons.today}
            icon={GitCompare}
            sub={`${data?.comparisons.total ?? 0} all time`}
          />
          <StatCard
            loading={isLoading}
            title="30d AI cost"
            value={data ? formatCost(data.usage30d.totalCost) : undefined}
            icon={Coins}
            sub={
              data
                ? `${data.usage30d.totalTokens.toLocaleString()} tokens`
                : undefined
            }
          />
          <StatCard
            loading={isLoading}
            title="API requests (24h)"
            value={data?.api24h.total}
            icon={Activity}
            sub={`${data?.api24h.rateLimited ?? 0} rate limited · avg ${data?.api24h.avgDurationMs ?? 0}ms`}
          />
          <StatCard
            loading={isLoading}
            title="Platform admins"
            value={data?.users.admins}
            icon={Users}
          />
        </div>

        {!isLoading && data?.plans && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="text-base">Subscriptions by plan</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {data.plans.map((p) => (
                <Badge key={p.plan} variant="secondary" className="text-sm">
                  {p.plan}: {p.count}
                </Badge>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/admin/users">Manage users</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/admin/usage">View AI usage</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/admin/ops">Platform ops</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  loading,
}: {
  title: string;
  value?: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  loading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-1.5 text-sm font-medium text-zinc-400">
          <Icon className="h-3.5 w-3.5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-9 w-24" />
        ) : (
          <>
            <p className="text-3xl font-bold text-zinc-100">{value ?? "—"}</p>
            {sub && <p className="mt-1 text-xs text-zinc-500">{sub}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}
