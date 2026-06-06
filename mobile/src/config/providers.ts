export type AIProviderId = "openai" | "anthropic" | "gemini" | "grok";

export interface ProviderMeta {
  id: AIProviderId;
  name: string;
  shortLabel: string;
  color: string;
  textColor: string;
  defaultModel: string;
}

export const PROVIDER_META: Record<AIProviderId, ProviderMeta> = {
  openai: {
    id: "openai",
    name: "OpenAI",
    shortLabel: "GPT",
    color: "#10b98133",
    textColor: "#34d399",
    defaultModel: "gpt-4o-mini",
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    shortLabel: "Claude",
    color: "#f9731633",
    textColor: "#fb923c",
    defaultModel: "claude-haiku-4-5-20251001",
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    shortLabel: "Gemini",
    color: "#3b82f633",
    textColor: "#60a5fa",
    defaultModel: "gemini-2.5-flash",
  },
  grok: {
    id: "grok",
    name: "Grok",
    shortLabel: "Grok",
    color: "#a1a1aa33",
    textColor: "#d4d4d8",
    defaultModel: "grok-4.3",
  },
};

export const PROVIDER_LIST = Object.values(PROVIDER_META);
