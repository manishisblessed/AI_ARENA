"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PROVIDER_META } from "@/config/providers";
import type { AIProviderId } from "@/server/providers/types";

const DEMO_PROVIDERS: AIProviderId[] = ["openai", "anthropic", "gemini"];

const DEMO_LINES: Record<AIProviderId, string[]> = {
  openai: [
    "Quantum computing uses qubits that can be 0 and 1 at once.",
    "This lets computers explore many solutions in parallel.",
  ],
  anthropic: [
    "Think of a qubit as a coin spinning in the air — not heads or tails yet.",
    "When measured, it settles into one state.",
  ],
  gemini: [
    "Unlike classical bits, qubits use superposition and entanglement.",
    "That's what gives quantum machines their edge for certain problems.",
  ],
  grok: [],
};

export function LiveDemoSection() {
  const [active, setActive] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setLineIndex((i) => {
        const provider = DEMO_PROVIDERS[active];
        const lines = DEMO_LINES[provider];
        if (i + 1 >= lines.length) {
          setActive((a) => (a + 1) % DEMO_PROVIDERS.length);
          return 0;
        }
        return i + 1;
      });
    }, 2200);
    return () => clearInterval(t);
  }, [active]);

  return (
    <section id="demo" className="relative z-10 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-zinc-100 sm:text-3xl">See it in action</h2>
          <p className="mt-3 text-sm text-zinc-500 sm:mt-4 sm:text-base">
            Three models answering the same prompt — streaming live.
          </p>
        </div>
        <motion.div
          layout
          className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 shadow-xl sm:mt-12 sm:p-6"
        >
          <p className="rounded-xl bg-zinc-800/60 px-3 py-2.5 text-xs text-zinc-300 sm:px-4 sm:py-3 sm:text-sm">
            <span className="text-zinc-500">Prompt: </span>
            Explain quantum computing in simple terms
          </p>
          <div className="mt-4 grid gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
            {DEMO_PROVIDERS.map((pid) => {
              const m = PROVIDER_META[pid];
              const isActive = pid === DEMO_PROVIDERS[active];
              const providerLines = DEMO_LINES[pid];
              const showLines = isActive
                ? providerLines.slice(0, lineIndex + 1)
                : providerLines;

              return (
                <div
                  key={pid}
                  className={`rounded-xl border p-4 transition-all ${
                    isActive
                      ? "border-violet-500/40 bg-violet-500/5"
                      : "border-zinc-800 bg-zinc-950/50 opacity-70"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                    <span className="text-xs font-medium text-zinc-300">
                      {m.name}
                    </span>
                    {isActive && (
                      <span className="ml-auto text-[10px] text-emerald-400">
                        streaming…
                      </span>
                    )}
                  </div>
                  <div className="mt-3 min-h-[4rem] space-y-2">
                    <AnimatePresence mode="popLayout">
                      {showLines.map((line, i) => (
                        <motion.p
                          key={`${pid}-${i}`}
                          initial={{ opacity: 0, x: -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="text-xs leading-relaxed text-zinc-400"
                        >
                          {line}
                        </motion.p>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
