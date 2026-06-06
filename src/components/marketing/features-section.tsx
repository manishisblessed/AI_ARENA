"use client";

import { motion } from "framer-motion";
import { FEATURES } from "@/config/marketing";

export function FeaturesSection() {
  return (
    <section id="features" className="relative z-10 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-zinc-100 sm:text-3xl md:text-4xl">
            Everything you need to compare AI
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-500 sm:mt-4 sm:text-base">
            From parallel streaming to AI-powered judging — built for developers,
            researchers, and teams.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:mt-16 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="group rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 transition-colors hover:border-violet-500/30 sm:p-6"
              >
                <div
                  className={`mb-4 inline-flex rounded-xl bg-gradient-to-br p-3 ${feature.color}`}
                >
                  <Icon className="h-6 w-6 text-zinc-100" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-100">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
