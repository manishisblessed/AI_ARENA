"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

interface UserDetailActionsProps {
  userId: string;
  status: string;
  platformRole: string;
  plan: string;
}

export function UserDetailActions({
  userId,
  status,
  platformRole,
  plan,
}: UserDetailActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(plan);

  async function patch(body: Record<string, string>) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Update failed");
        return;
      }
      toast.success("User updated");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      {status === "ACTIVE" ? (
        <Button
          disabled={loading}
          className="bg-rose-600 hover:bg-rose-500"
          onClick={() => patch({ status: "SUSPENDED" })}
        >
          Suspend account
        </Button>
      ) : (
        <Button disabled={loading} onClick={() => patch({ status: "ACTIVE" })}>
          Activate account
        </Button>
      )}

      {platformRole === "ADMIN" ? (
        <Button
          variant="secondary"
          disabled={loading}
          onClick={() => patch({ platformRole: "USER" })}
        >
          Remove admin
        </Button>
      ) : (
        <Button
          variant="secondary"
          disabled={loading}
          onClick={() => patch({ platformRole: "ADMIN" })}
        >
          Make admin
        </Button>
      )}

      <div className="flex items-center gap-2">
        <Select
          value={selectedPlan}
          onChange={(e) => setSelectedPlan(e.target.value)}
          className="w-[140px]"
          aria-label="Subscription plan"
        >
          <option value="FREE">FREE</option>
          <option value="PRO">PRO</option>
          <option value="AGENCY">AGENCY</option>
        </Select>
        <Button
          variant="outline"
          disabled={loading || selectedPlan === plan}
          onClick={() => patch({ plan: selectedPlan })}
        >
          Update plan
        </Button>
      </div>
    </div>
  );
}
