"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SkeletonCard } from "@/components/ui/skeleton";

interface Workspace {
  id: string;
  name: string;
  role: string;
  createdAt: string;
}

export default function WorkspacesPage() {
  const [name, setName] = useState("");
  const queryClient = useQueryClient();

  const { data: workspaces, isLoading } = useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await fetch("/api/workspaces");
      if (!res.ok) throw new Error("Failed to load");
      const json = await res.json();
      return json.workspaces as Workspace[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (workspaceName: string) => {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: workspaceName }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to create");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      setName("");
      toast.success("Workspace created");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Workspaces"
          description="Organize comparisons by team or project"
        />

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-base">Create workspace</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Workspace name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button
              className="w-full sm:w-auto"
              onClick={() => name.trim() && createMutation.mutate(name.trim())}
              disabled={createMutation.isPending || !name.trim()}
            >
              <Plus className="h-4 w-4" />
              Create
            </Button>
          </CardContent>
        </Card>

        <div className="mt-8 space-y-3">
          {isLoading &&
            Array.from({ length: 2 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          {workspaces?.map((ws) => (
            <Card key={ws.id}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="font-medium">{ws.name}</p>
                  <p className="text-xs text-zinc-500">
                    {new Date(ws.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant="secondary">{ws.role}</Badge>
              </CardContent>
            </Card>
          ))}
          {!isLoading && workspaces?.length === 0 && (
            <EmptyState
              icon={Users}
              title="No extra workspaces"
              description="Your default workspace is ready. Create another to organize separate teams or projects."
            />
          )}
        </div>
      </div>
    </div>
  );
}
