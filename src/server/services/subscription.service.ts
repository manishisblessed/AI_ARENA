import type { SubscriptionPlan } from "@prisma/client";
import { PLANS, getPlanLimits } from "@/config/plans";
import { PlanLimitError } from "@/lib/rbac";
import { subscriptionRepository } from "@/server/repositories/subscription.repository";
import { usageRepository } from "@/server/repositories/usage.repository";

export class SubscriptionService {
  async getUserPlan(userId: string) {
    const sub = await subscriptionRepository.ensureFreeSubscription(userId);
    const limits = getPlanLimits(sub.plan);
    const todayUsage = await usageRepository.getTodayPromptCount(userId);

    return {
      plan: sub.plan,
      status: sub.status,
      limits,
      usage: {
        promptsToday: todayUsage,
        promptsLimit: limits.maxPromptsPerDay,
      },
      planDetails: PLANS[sub.plan],
      currentPeriodEnd: sub.currentPeriodEnd,
      stripeCustomerId: sub.stripeCustomerId,
    };
  }

  async assertCanCreateComparison(
    userId: string,
    modelCount: number
  ): Promise<void> {
    const { plan, limits, usage } = await this.getUserPlan(userId);

    if (
      limits.maxModelsPerComparison &&
      modelCount > limits.maxModelsPerComparison
    ) {
      throw new PlanLimitError(
        `${PLANS[plan].name} plan allows up to ${limits.maxModelsPerComparison} models per comparison. Upgrade for more.`
      );
    }

    if (limits.maxPromptsPerDay !== null) {
      if (usage.promptsToday >= limits.maxPromptsPerDay) {
        throw new PlanLimitError(
          `Daily limit of ${limits.maxPromptsPerDay} prompts reached. Upgrade to Pro for unlimited comparisons.`
        );
      }
    }
  }

  async assertCanUseJudge(userId: string): Promise<void> {
    const { plan, limits } = await this.getUserPlan(userId);
    if (!limits.aiJudge) {
      throw new PlanLimitError(
        `AI Judge is available on Pro and Agency plans. Upgrade from ${PLANS[plan].name} to unlock it.`
      );
    }
  }

  async assertCanViewAdvancedAnalytics(userId: string): Promise<void> {
    const { limits } = await this.getUserPlan(userId);
    if (!limits.advancedAnalytics) {
      throw new PlanLimitError(
        "Advanced analytics requires a Pro or Agency plan."
      );
    }
  }

  async recordPromptUsage(userId: string) {
    return usageRepository.incrementPromptCount(userId);
  }

  planFromStripePrice(priceId: string): SubscriptionPlan {
    if (priceId === process.env.STRIPE_PRICE_AGENCY_MONTHLY) return "AGENCY";
    if (priceId === process.env.STRIPE_PRICE_PRO_MONTHLY) return "PRO";
    return "FREE";
  }
}

export const subscriptionService = new SubscriptionService();
