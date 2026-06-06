"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/config/plans";

export function PricingSection() {
  return (
    <section id="pricing" className="relative z-10 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-zinc-100 sm:text-3xl">Simple pricing</h2>
          <p className="mt-3 text-sm text-zinc-500 sm:mt-4 sm:text-base">
            Start free. Upgrade when you need more power.
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:mt-12 sm:gap-6 md:grid-cols-3">
          {(["FREE", "PRO", "AGENCY"] as const).map((planId, i) => {
            const plan = PLANS[planId];
            const highlighted = planId === "PRO";
            return (
              <motion.div
                key={planId}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl border p-6 ${
                  highlighted
                    ? "border-violet-500/50 bg-gradient-to-b from-violet-500/10 to-zinc-900/40 shadow-lg shadow-violet-500/10"
                    : "border-zinc-800 bg-zinc-900/40"
                }`}
              >
                {highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-violet-600 px-3 py-0.5 text-xs font-medium text-white">
                    Popular
                  </span>
                )}
                <h3 className="font-semibold text-zinc-100">{plan.name}</h3>
                <p className="mt-1 text-3xl font-bold">{plan.priceLabel}</p>
                <p className="mt-1 text-sm text-zinc-500">{plan.description}</p>
                <ul className="mt-6 space-y-3">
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
                <Button
                  className="mt-8 w-full"
                  variant={highlighted ? "default" : "outline"}
                  asChild
                >
                  <Link href="/register">
                    {planId === "FREE" ? "Get started" : "Start trial"}
                  </Link>
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
