"use client";

import { motion } from "framer-motion";

const COLUMNS = [
  { name: "GPT-4o", color: "bg-emerald-500/30", delay: 0 },
  { name: "Claude", color: "bg-orange-500/30", delay: 0.15 },
  { name: "Gemini", color: "bg-blue-500/30", delay: 0.3 },
];

export function HeroMockup() {
  return (
    <div className="relative mx-auto mt-12 max-w-4xl rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 shadow-2xl shadow-violet-500/10 backdrop-blur-sm sm:mt-16 sm:p-4">
      <div className="mb-3 flex items-center gap-2 border-b border-zinc-800/80 pb-3">
        <div className="h-2 w-2 rounded-full bg-rose-500/80" />
        <div className="h-2 w-2 rounded-full bg-amber-500/80" />
        <div className="h-2 w-2 rounded-full bg-emerald-500/80" />
        <span className="ml-2 text-[11px] text-zinc-600 sm:text-xs">New Comparison</span>
      </div>
      <p className="mb-4 rounded-xl bg-zinc-800/50 px-3 py-2.5 text-left text-xs text-zinc-400 sm:px-4 sm:py-3 sm:text-sm">
        Explain quantum computing in simple terms…
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {COLUMNS.map((col) => (
          <motion.div
            key={col.name}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: col.delay + 0.3, duration: 0.5 }}
            className="rounded-xl border border-zinc-800/80 bg-zinc-950/80 p-3"
          >
            <div className={`mb-2 h-1.5 w-8 rounded-full ${col.color}`} />
            <p className="text-xs font-medium text-zinc-300">{col.name}</p>
            <div className="mt-2 space-y-1.5">
              {[100, 85, 70, 55].map((w, i) => (
                <motion.div
                  key={i}
                  className="h-1.5 rounded-full bg-zinc-700/80"
                  initial={{ width: 0 }}
                  animate={{ width: `${w}%` }}
                  transition={{
                    delay: col.delay + 0.8 + i * 0.2,
                    duration: 0.6,
                  }}
                />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
