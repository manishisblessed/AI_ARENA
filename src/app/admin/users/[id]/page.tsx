import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { adminService } from "@/server/services/admin.service";
import { UserDetailActions } from "@/components/admin/user-detail-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCost } from "@/lib/utils";

type Params = { params: Promise<{ id: string }> };

export default async function AdminUserDetailPage({ params }: Params) {
  const { id } = await params;

  let data;
  try {
    data = await adminService.getUser(id);
  } catch {
    notFound();
  }

  const { user, usage } = data;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin/users"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">
              {user.name ?? "Unnamed user"}
            </h1>
            <p className="mt-1 text-zinc-500">{user.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="secondary">
                {user.subscription?.plan ?? "FREE"}
              </Badge>
              <Badge variant="secondary">{user.platformRole}</Badge>
              <Badge
                variant={user.status === "ACTIVE" ? "secondary" : "error"}
              >
                {user.status}
              </Badge>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <UserDetailActions
            userId={user.id}
            status={user.status}
            platformRole={user.platformRole}
            plan={user.subscription?.plan ?? "FREE"}
          />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-zinc-400">Comparisons</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{user._count.comparisons}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-zinc-400">30d tokens</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {usage.totalTokens.toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-zinc-400">30d AI cost</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{formatCost(usage.totalCost)}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Provider usage (30d)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.entries(usage.providerTotals).map(([provider, stats]) => (
              <div
                key={provider}
                className="flex justify-between rounded-lg border border-zinc-800/80 px-3 py-2 text-sm"
              >
                <span className="text-zinc-300">{provider}</span>
                <span className="text-zinc-500">
                  {stats.count} calls · {formatCost(stats.cost)}
                </span>
              </div>
            ))}
            {Object.keys(usage.providerTotals).length === 0 && (
              <p className="text-sm text-zinc-600">No AI usage in the last 30 days</p>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Workspaces</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {user.memberships.map((m) => (
              <div
                key={m.workspace.id}
                className="flex justify-between rounded-lg border border-zinc-800/80 px-3 py-2 text-sm"
              >
                <span className="text-zinc-300">{m.workspace.name}</span>
                <Badge variant="secondary">{m.role}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="mt-6 text-xs text-zinc-600">
          Joined {new Date(user.createdAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
