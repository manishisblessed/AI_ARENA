"use client";

import { useQuery } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { formatAuditAction } from "@/components/admin/format-action";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

interface AuditEntry {
  id: string;
  action: string;
  resource: string;
  resourceId: string | null;
  createdAt: string;
  user: { id: string; email: string; name: string | null } | null;
}

export default function AdminAuditPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-audit"],
    queryFn: async () => {
      const res = await fetch("/api/admin/audit?limit=100");
      if (!res.ok) throw new Error("Failed to load audit");
      return res.json() as Promise<{ items: AuditEntry[]; total: number }>;
    },
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          title="Audit log"
          description={`${data?.total ?? 0} platform events`}
        />

        <Card className="mt-8">
          <CardContent className="p-4">
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="mb-2 h-14 w-full" />
              ))}

            <div className="space-y-2">
              {data?.items.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      {formatAuditAction(entry.action)}
                    </p>
                    <p className="text-xs text-zinc-600">
                      {entry.user?.email ?? "System"} · {entry.resource}
                      {entry.resourceId
                        ? ` · ${entry.resourceId.slice(0, 8)}…`
                        : ""}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {new Date(entry.createdAt).toLocaleString()}
                  </Badge>
                </div>
              ))}
            </div>

            {!isLoading && data?.items.length === 0 && (
              <EmptyState
                icon={Shield}
                title="No audit events"
                description="Admin and user actions will appear here."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
