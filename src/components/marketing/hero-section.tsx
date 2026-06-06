"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { HeroMockup } from "./hero-mockup";

export function HeroSection() {
  return (
    <section className="relative z-10 px-4 pb-16 pt-6 sm:px-6 sm:pb-20 sm:pt-8">
      <div className="mx-auto max-w-4xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300 sm:px-4 sm:text-xs"
        >
          4 providers · Live streaming · AI Judge
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-b from-white via-zinc-100 to-zinc-500 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-5xl md:text-6xl lg:text-7xl"
        >
          Compare AI Models Side-by-Side
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-auto mt-5 max-w-2xl text-base text-zinc-400 sm:mt-6 sm:text-lg md:text-xl"
        >
          Run one prompt across GPT, Claude, Gemini and Grok.
          Stream responses in real-time and discover the best answer instantly.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
        >
          <Button size="lg" asChild className="shadow-lg shadow-violet-500/20">
            <Link href="/register">
              Start Comparing
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="#demo">
              <Play className="h-4 w-4" />
              Watch Demo
            </a>
          </Button>
        </motion.div>
      </div>
      <HeroMockup />
    </section>
  );
}
