import type { SubscriptionPlan } from "@prisma/client";

export interface PlanLimits {
  maxPromptsPerDay: number | null;
  maxModelsPerComparison: number;
  aiJudge: boolean;
  advancedAnalytics: boolean;
  exports: boolean;
  workspaces: boolean;
}

export interface PlanDefinition {
  id: SubscriptionPlan;
  name: string;
  description: string;
  priceMonthly: number;
  priceLabel: string;
  stripePriceEnvKey?: string;
  limits: PlanLimits;
  features: string[];
}

export const PLANS: Record<SubscriptionPlan, PlanDefinition> = {
  FREE: {
    id: "FREE",
    name: "Free",
    description: "Get started with AI comparison",
    priceMonthly: 0,
    priceLabel: "$0",
    limits: {
      maxPromptsPerDay: 20,
      maxModelsPerComparison: 3,
      aiJudge: false,
      advancedAnalytics: false,
      exports: false,
      workspaces: true,
    },
    features: [
      "20 prompts per day",
      "Up to 3 models per comparison",
      "Basic metrics",
      "1 workspace",
    ],
  },
  PRO: {
    id: "PRO",
    name: "Pro",
    description: "Unlimited comparisons for power users",
    priceMonthly: 29,
    priceLabel: "$29/mo",
    stripePriceEnvKey: "STRIPE_PRICE_PRO_MONTHLY",
    limits: {
      maxPromptsPerDay: null,
      maxModelsPerComparison: 4,
      aiJudge: true,
      advancedAnalytics: true,
      exports: true,
      workspaces: true,
    },
    features: [
      "Unlimited prompts",
      "All 4 models",
      "AI Judge",
      "Advanced analytics",
      "PDF, Markdown & Word exports",
    ],
  },
  AGENCY: {
    id: "AGENCY",
    name: "Agency",
    description: "Teams, workspaces & full analytics",
    priceMonthly: 99,
    priceLabel: "$99/mo",
    stripePriceEnvKey: "STRIPE_PRICE_AGENCY_MONTHLY",
    limits: {
      maxPromptsPerDay: null,
      maxModelsPerComparison: 99,
      aiJudge: true,
      advancedAnalytics: true,
      exports: true,
      workspaces: true,
    },
    features: [
      "Everything in Pro",
      "All models — no limit",
      "Unlimited workspaces",
      "Team collaboration",
      "Priority support",
    ],
  },
};

export function getPlanLimits(plan: SubscriptionPlan): PlanLimits {
  return PLANS[plan].limits;
}

export function getStripePriceId(plan: SubscriptionPlan): string | null {
  const def = PLANS[plan];
  if (!def.stripePriceEnvKey) return null;
  return process.env[def.stripePriceEnvKey] ?? null;
}
