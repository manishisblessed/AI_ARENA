import type { SubscriptionPlan, SubscriptionStatus } from "@prisma/client";
import { db } from "@/lib/db";

export class SubscriptionRepository {
  async findByUserId(userId: string) {
    return db.subscription.findUnique({ where: { userId } });
  }

  async ensureFreeSubscription(userId: string) {
    const existing = await this.findByUserId(userId);
    if (existing) return existing;

    return db.subscription.create({
      data: {
        userId,
        plan: "FREE",
        status: "ACTIVE",
      },
    });
  }

  async updatePlan(
    userId: string,
    data: {
      plan: SubscriptionPlan;
      status?: SubscriptionStatus;
      stripeCustomerId?: string;
      stripeSubscriptionId?: string | null;
      stripePriceId?: string | null;
      currentPeriodEnd?: Date | null;
    }
  ) {
    return db.subscription.upsert({
      where: { userId },
      create: {
        userId,
        plan: data.plan,
        status: data.status ?? "ACTIVE",
        stripeCustomerId: data.stripeCustomerId,
        stripeSubscriptionId: data.stripeSubscriptionId,
        stripePriceId: data.stripePriceId,
        currentPeriodEnd: data.currentPeriodEnd,
      },
      update: {
        plan: data.plan,
        status: data.status,
        stripeCustomerId: data.stripeCustomerId,
        stripeSubscriptionId: data.stripeSubscriptionId,
        stripePriceId: data.stripePriceId,
        currentPeriodEnd: data.currentPeriodEnd,
      },
    });
  }

  async findByStripeCustomerId(stripeCustomerId: string) {
    return db.subscription.findUnique({
      where: { stripeCustomerId },
    });
  }

  async findByStripeSubscriptionId(stripeSubscriptionId: string) {
    return db.subscription.findFirst({
      where: { stripeSubscriptionId },
    });
  }
}

export const subscriptionRepository = new SubscriptionRepository();
