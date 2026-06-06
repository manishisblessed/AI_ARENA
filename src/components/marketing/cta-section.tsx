"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="relative z-10 px-4 py-16 sm:px-6 sm:py-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="mx-auto max-w-3xl rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-500/15 via-zinc-900/80 to-indigo-500/10 px-6 py-12 text-center sm:px-8 sm:py-16"
      >
        <h2 className="text-xl font-bold text-zinc-100 sm:text-2xl md:text-3xl">
          Ready to find the best AI answer?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-400 sm:mt-4 sm:text-base">
          Join teams comparing models in real-time. Free to start — no credit
          card required.
        </p>
        <Button size="lg" className="mt-6 sm:mt-8" asChild>
          <Link href="/register">
            Create free account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </motion.div>
    </section>
  );
}
