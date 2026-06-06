import type { SubscriptionPlan } from "@prisma/client";
import { PLANS, getStripePriceId } from "@/config/plans";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { subscriptionRepository } from "@/server/repositories/subscription.repository";
import { subscriptionService } from "@/server/services/subscription.service";

export class BillingService {
  async getSubscription(userId: string) {
    return subscriptionService.getUserPlan(userId);
  }

  async createCheckoutSession(
    userId: string,
    email: string,
    plan: SubscriptionPlan
  ) {
    const stripe = getStripe();
    if (!stripe) {
      throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY to .env");
    }

    const priceId = getStripePriceId(plan);
    if (!priceId) {
      throw new Error(
        `Stripe price not configured for ${plan}. Set ${PLANS[plan].stripePriceEnvKey} in .env`
      );
    }

    let sub = await subscriptionRepository.findByUserId(userId);
    sub ??= await subscriptionRepository.ensureFreeSubscription(userId);

    let customerId = sub.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email,
        metadata: { userId },
      });
      customerId = customer.id;
      await subscriptionRepository.updatePlan(userId, {
        plan: sub.plan,
        stripeCustomerId: customerId,
      });
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/billing?success=1`,
      cancel_url: `${baseUrl}/billing?canceled=1`,
      metadata: { userId, plan },
      subscription_data: {
        metadata: { userId, plan },
      },
    });

    return { url: session.url };
  }

  async createPortalSession(userId: string) {
    const stripe = getStripe();
    if (!stripe) {
      throw new Error("Stripe is not configured");
    }

    const sub = await subscriptionRepository.findByUserId(userId);
    if (!sub?.stripeCustomerId) {
      throw new Error("No billing account found. Subscribe to a plan first.");
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const session = await stripe.billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: `${baseUrl}/billing`,
    });

    return { url: session.url };
  }

  async handleWebhookEvent(payload: string, signature: string) {
    const stripe = getStripe();
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!stripe || !secret) {
      throw new Error("Stripe webhook not configured");
    }

    const event = stripe.webhooks.constructEvent(payload, signature, secret);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const plan = (session.metadata?.plan ?? "PRO") as SubscriptionPlan;
        if (userId && session.subscription) {
          const subId =
            typeof session.subscription === "string"
              ? session.subscription
              : session.subscription.id;
          await subscriptionRepository.updatePlan(userId, {
            plan,
            status: "ACTIVE",
            stripeCustomerId:
              typeof session.customer === "string"
                ? session.customer
                : session.customer?.id,
            stripeSubscriptionId: subId,
            stripePriceId: session.metadata?.priceId ?? null,
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.created": {
        const subscription = event.data.object;
        const userId = subscription.metadata?.userId;
        if (!userId) break;

        const priceId = subscription.items.data[0]?.price.id;
        const plan = subscriptionService.planFromStripePrice(priceId ?? "");
        const status =
          subscription.status === "active"
            ? "ACTIVE"
            : subscription.status === "trialing"
              ? "TRIALING"
              : subscription.status === "past_due"
                ? "PAST_DUE"
                : "CANCELED";

        const periodEnd = (
          subscription as { current_period_end?: number }
        ).current_period_end;

        await subscriptionRepository.updatePlan(userId, {
          plan: status === "ACTIVE" || status === "TRIALING" ? plan : "FREE",
          status,
          stripeSubscriptionId: subscription.id,
          stripePriceId: priceId,
          currentPeriodEnd: periodEnd
            ? new Date(periodEnd * 1000)
            : null,
        });
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const userId = subscription.metadata?.userId;
        if (userId) {
          await subscriptionRepository.updatePlan(userId, {
            plan: "FREE",
            status: "CANCELED",
            stripeSubscriptionId: null,
            stripePriceId: null,
            currentPeriodEnd: null,
          });
        }
        break;
      }
    }

    return { received: true };
  }
}

export const billingService = new BillingService();
