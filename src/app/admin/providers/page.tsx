"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Server } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Provider {
  id: string;
  name: string;
  configured: boolean;
  defaultModel: string;
}

export default function AdminProvidersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-providers"],
    queryFn: async () => {
      const res = await fetch("/api/admin/providers");
      if (!res.ok) throw new Error("Failed to load providers");
      const json = await res.json();
      return json.providers as Provider[];
    },
  });

  const configured = data?.filter((p) => p.configured).length ?? 0;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="AI providers"
          description={`${configured} of ${data?.length ?? 0} providers configured via environment keys`}
        />

        <Card className="mt-8">
          <CardContent className="divide-y divide-zinc-800/80 p-0">
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="m-4 h-16" />
              ))}
            {data?.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 px-4 py-4"
              >
                <div className="flex items-center gap-3">
                  <Server className="h-5 w-5 text-zinc-500" />
                  <div>
                    <p className="font-medium text-zinc-200">{p.name}</p>
                    <p className="text-xs text-zinc-600">
                      Default: {p.defaultModel}
                    </p>
                  </div>
                </div>
                {p.configured ? (
                  <span className="flex items-center gap-1.5 text-sm text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Configured
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-sm text-zinc-500">
                    <XCircle className="h-4 w-4" />
                    Missing API key
                  </span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
