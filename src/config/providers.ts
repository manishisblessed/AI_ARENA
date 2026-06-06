import type { AIProviderId } from "@/server/providers/types";

export const PROVIDER_META: Record<
  AIProviderId,
  {
    name: string;
    color: string;
    defaultModel: string;
    shortLabel: string;
    iconBg: string;
  }
> = {
  openai: {
    name: "OpenAI",
    shortLabel: "GPT",
    color: "from-emerald-500/20 to-teal-500/20",
    iconBg: "bg-emerald-500/20 text-emerald-300",
    defaultModel: "gpt-4o-mini",
  },
  anthropic: {
    name: "Anthropic",
    shortLabel: "Claude",
    color: "from-orange-500/20 to-amber-500/20",
    iconBg: "bg-orange-500/20 text-orange-300",
    defaultModel: "claude-haiku-4-5-20251001",
  },
  gemini: {
    name: "Google Gemini",
    shortLabel: "Gemini",
    color: "from-blue-500/20 to-cyan-500/20",
    iconBg: "bg-blue-500/20 text-blue-300",
    defaultModel: "gemini-2.5-flash",
  },
  grok: {
    name: "xAI Grok",
    shortLabel: "Grok",
    color: "from-zinc-500/20 to-slate-500/20",
    iconBg: "bg-zinc-500/20 text-zinc-200",
    defaultModel: "grok-4.3",
  },
};

export const PROVIDER_LIST = Object.entries(PROVIDER_META).map(
  ([id, meta]) => ({
    id: id as AIProviderId,
    ...meta,
  })
);
