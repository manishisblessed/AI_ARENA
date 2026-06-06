"use client";

import { useQuery } from "@tanstack/react-query";

export function useSubscription() {
  return useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const res = await fetch("/api/billing/subscription");
      if (!res.ok) throw new Error("Failed to load subscription");
      const json = await res.json();
      return json.subscription as {
        plan: string;
        status: string;
        limits: {
          maxPromptsPerDay: number | null;
          maxModelsPerComparison: number;
          aiJudge: boolean;
          advancedAnalytics: boolean;
          exports: boolean;
        };
        usage: {
          promptsToday: number;
          promptsLimit: number | null;
        };
        planDetails: {
          name: string;
          priceLabel: string;
        };
      };
    },
  });
}
