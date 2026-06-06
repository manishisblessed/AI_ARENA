"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PLANS } from "@/config/plans";
import type { SubscriptionPlan } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const stripeReady = Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

function BillingContent() {
  const searchParams = useSearchParams();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const toastShown = useRef(false);
  const { data: sub, isLoading } = useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const res = await fetch("/api/billing/subscription");
      if (!res.ok) throw new Error("Failed to load");
      const json = await res.json();
      return json.subscription;
    },
  });

  useEffect(() => {
    if (searchParams.get("success") && !toastShown.current) {
      toastShown.current = true;
      toast.success("Subscription updated successfully!");
    }
  }, [searchParams]);

  const checkout = async (plan: SubscriptionPlan) => {
    if (plan === "FREE") return;
    setLoadingPlan(plan);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Checkout failed");
        return;
      }
      if (json.url) window.location.href = json.url;
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoadingPlan(null);
    }
  };

  const openPortal = async () => {
    setLoadingPlan("portal");
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not open billing portal");
        return;
      }
      if (json.url) window.location.href = json.url;
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentPlan = (sub?.plan ?? "FREE") as SubscriptionPlan;
  const planOrder: SubscriptionPlan[] = ["FREE", "PRO", "AGENCY"];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-xl font-bold text-zinc-100 sm:text-2xl">Billing</h1>
        <p className="mt-2 text-sm text-zinc-500 sm:text-base">
          Manage your subscription and usage limits
        </p>

        {isLoading ? (
          <Skeleton className="mt-8 h-24 w-full" />
        ) : (
          <Card className="mt-8">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <p className="text-sm text-zinc-500">Current plan</p>
                <p className="text-xl font-bold text-zinc-100">
                  {sub?.planDetails?.name ?? "Free"}
                </p>
                {sub?.usage && (
                  <p className="mt-1 text-xs text-zinc-500">
                    {sub.usage.promptsLimit != null
                      ? `${sub.usage.promptsToday} / ${sub.usage.promptsLimit} prompts today`
                      : "Unlimited prompts"}
                    {" · "}
                    Up to {sub.limits.maxModelsPerComparison} models per run
                  </p>
                )}
              </div>
              {currentPlan !== "FREE" && stripeReady && (
                <Button variant="outline" onClick={openPortal} disabled={!!loadingPlan}>
                  {loadingPlan === "portal" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4" />
                  )}
                  Manage subscription
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {!stripeReady && (
          <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            Stripe is not configured. Add STRIPE_SECRET_KEY and price IDs to
            enable checkout. Free plan works without Stripe.
          </p>
        )}

        <div className="mt-8 grid gap-4 sm:mt-10 sm:gap-6 md:grid-cols-3">
          {planOrder.map((planId) => {
            const plan = PLANS[planId];
            const isCurrent = currentPlan === planId;
            const isPopular = planId === "PRO";

            return (
              <Card
                key={planId}
                className={cn(
                  "relative",
                  isPopular && "border-violet-500/50",
                  isCurrent && "ring-2 ring-violet-500/40"
                )}
              >
                {isPopular && (
                  <Badge className="absolute -top-2 right-4">Popular</Badge>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <p className="text-2xl font-bold text-zinc-100">
                    {plan.priceLabel}
                  </p>
                  <p className="text-sm text-zinc-500">{plan.description}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2 text-sm text-zinc-400"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {isCurrent ? (
                    <Button variant="secondary" className="w-full" disabled>
                      Current plan
                    </Button>
                  ) : planId === "FREE" ? (
                    <Button variant="outline" className="w-full" disabled>
                      Free forever
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      variant={isPopular ? "default" : "outline"}
                      disabled={!stripeReady || !!loadingPlan}
                      onClick={() => checkout(planId)}
                    >
                      {loadingPlan === planId ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : null}
                      Upgrade to {plan.name}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading…</div>}>
      <BillingContent />
    </Suspense>
  );
}
