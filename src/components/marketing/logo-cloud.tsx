"use client";

import { motion } from "framer-motion";
import { LOGO_CLOUD } from "@/config/marketing";

export function LogoCloud() {
  return (
    <section className="relative z-10 border-y border-zinc-800/50 bg-zinc-950/50 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-xs font-medium uppercase tracking-wider text-zinc-600">
          Trusted by teams building with AI
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 sm:mt-8 sm:gap-x-12 sm:gap-y-6">
          {LOGO_CLOUD.map((name, i) => (
            <motion.span
              key={name}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-400"
            >
              {name}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
