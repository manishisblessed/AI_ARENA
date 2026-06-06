"use client";

import { useQuery } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface AuditEntry {
  id: string;
  action: string;
  resource: string;
  resourceId: string | null;
  createdAt: string;
  metadata: Record<string, unknown> | null;
}

export default function SettingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["audit"],
    queryFn: async () => {
      const res = await fetch("/api/audit");
      if (!res.ok) throw new Error("Failed to load audit logs");
      const json = await res.json();
      return json.logs as AuditEntry[];
    },
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Settings"
          description="Security activity and account audit trail"
        />

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-violet-400" />
              Audit log
            </CardTitle>
            <p className="text-sm text-zinc-500">
              Recent actions on your account (last 100 events)
            </p>
          </CardHeader>
          <CardContent>
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="mb-2 h-12 w-full" />
              ))}

            <div className="space-y-2">
              {data?.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      {formatAction(entry.action)}
                    </p>
                    <p className="text-xs text-zinc-600">
                      {entry.resource}
                      {entry.resourceId
                        ? ` · ${entry.resourceId.slice(0, 8)}…`
                        : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="text-xs">
                      {new Date(entry.createdAt).toLocaleString()}
                    </Badge>
                  </div>
                </div>
              ))}

              {!isLoading && data?.length === 0 && (
                <EmptyState
                  icon={Shield}
                  title="No audit events yet"
                  description="Actions like comparisons, exports, and billing changes will appear here."
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function formatAction(action: string): string {
  return action
    .split(".")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" · ");
}
