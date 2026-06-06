"use client";

import { useSubscription } from "@/hooks/use-subscription";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const planVariants: Record<string, "secondary" | "default" | "success"> = {
  FREE: "secondary",
  PRO: "default",
  AGENCY: "success",
};

export function PlanBadge({ className }: { className?: string }) {
  const { data } = useSubscription();
  const plan = data?.plan ?? "FREE";
  const name = data?.planDetails?.name ?? plan;

  return (
    <Badge
      variant={planVariants[plan] ?? "secondary"}
      className={cn("text-xs", className)}
    >
      {name} Plan
    </Badge>
  );
}
