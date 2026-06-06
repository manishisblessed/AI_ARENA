"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface UserRow {
  id: string;
  name: string | null;
  email: string;
  platformRole: string;
  status: string;
  createdAt: string;
  subscription: { plan: string; status: string } | null;
  _count: { comparisons: number; memberships: number };
}

export default function AdminUsersPage() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", search],
    queryFn: async () => {
      const params = new URLSearchParams({ page: "1", limit: "50" });
      if (search) params.set("q", search);
      const res = await fetch(`/api/admin/users?${params}`);
      if (!res.ok) throw new Error("Failed to load users");
      return res.json() as Promise<{ users: UserRow[]; total: number }>;
    },
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <PageHeader
          title="Users"
          description={`${data?.total ?? 0} registered accounts`}
        />

        <form
          className="mt-6 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(q.trim());
          }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              className="pl-9"
              placeholder="Search by name or email…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
          >
            Search
          </button>
        </form>

        <Card className="mt-6">
          <CardContent className="p-0">
            {isLoading &&
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="m-3 h-14 w-auto" />
              ))}

            <div className="divide-y divide-zinc-800/80">
              {data?.users.map((user) => (
                <Link
                  key={user.id}
                  href={`/admin/users/${user.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-zinc-900/50"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-zinc-100">
                      {user.name ?? "Unnamed"}
                    </p>
                    <p className="truncate text-sm text-zinc-500">
                      {user.email}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">
                      {user.subscription?.plan ?? "FREE"}
                    </Badge>
                    {user.platformRole === "ADMIN" && (
                      <Badge className="bg-rose-500/20 text-rose-200">
                        Admin
                      </Badge>
                    )}
                    {user.status === "SUSPENDED" && (
                      <Badge variant="error">Suspended</Badge>
                    )}
                    <span className="text-xs text-zinc-600">
                      {user._count.comparisons} comparisons
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
