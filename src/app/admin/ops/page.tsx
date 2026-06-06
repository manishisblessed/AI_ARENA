"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Megaphone, Flag } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface FeatureFlag {
  id: string;
  key: string;
  enabled: boolean;
  description: string | null;
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  active: boolean;
  createdAt: string;
}

export default function AdminOpsPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const { data: flags, isLoading: flagsLoading } = useQuery({
    queryKey: ["admin-flags"],
    queryFn: async () => {
      const res = await fetch("/api/admin/feature-flags");
      if (!res.ok) throw new Error("Failed to load flags");
      const json = await res.json();
      return json.flags as FeatureFlag[];
    },
  });

  const { data: announcements, isLoading: annLoading } = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: async () => {
      const res = await fetch("/api/admin/announcements");
      if (!res.ok) throw new Error("Failed to load announcements");
      const json = await res.json();
      return json.announcements as Announcement[];
    },
  });

  async function toggleFlag(key: string, enabled: boolean) {
    const res = await fetch(
      `/api/admin/feature-flags/${encodeURIComponent(key)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      }
    );
    if (!res.ok) {
      toast.error("Failed to update flag");
      return;
    }
    toast.success("Feature flag updated");
    queryClient.invalidateQueries({ queryKey: ["admin-flags"] });
  }

  async function createAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, message, active: true }),
    });
    if (!res.ok) {
      toast.error("Failed to create announcement");
      return;
    }
    toast.success("Announcement published");
    setTitle("");
    setMessage("");
    queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
  }

  async function toggleAnnouncement(id: string, active: boolean) {
    const res = await fetch(`/api/admin/announcements/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active }),
    });
    if (!res.ok) {
      toast.error("Failed to update");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
  }

  async function deleteAnnouncement(id: string) {
    if (!confirm("Delete this announcement?")) return;
    const res = await fetch(`/api/admin/announcements/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Failed to delete");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Platform ops"
          description="Feature flags, maintenance mode, and user announcements"
        />

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Flag className="h-4 w-4 text-violet-400" />
              Feature flags
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {flagsLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            {flags?.map((flag) => (
              <div
                key={flag.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-zinc-800/80 px-4 py-3"
              >
                <div>
                  <p className="font-mono text-sm font-medium text-zinc-200">
                    {flag.key}
                  </p>
                  <p className="text-xs text-zinc-600">
                    {flag.description ?? "No description"}
                  </p>
                </div>
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={flag.enabled}
                    onCheckedChange={(v) =>
                      toggleFlag(flag.key, v === true)
                    }
                  />
                  <span className="text-sm text-zinc-400">
                    {flag.enabled ? "On" : "Off"}
                  </span>
                </label>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Megaphone className="h-4 w-4 text-violet-400" />
              Broadcast announcement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createAnnouncement} className="space-y-4">
              <div>
                <Label htmlFor="ann-title">Title</Label>
                <Input
                  id="ann-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="ann-msg">Message</Label>
                <Textarea
                  id="ann-msg"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={3}
                  className="mt-1"
                />
              </div>
              <Button type="submit">Publish</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-base">Announcements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {annLoading &&
              Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            {announcements?.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-zinc-800/80 px-4 py-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-zinc-200">{a.title}</p>
                    <p className="mt-1 text-sm text-zinc-500">{a.message}</p>
                  </div>
                  <Badge variant={a.active ? "default" : "secondary"}>
                    {a.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toggleAnnouncement(a.id, !a.active)}
                  >
                    {a.active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteAnnouncement(a.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
            {!annLoading && announcements?.length === 0 && (
              <p className="text-sm text-zinc-600">No announcements yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
