import type { AIProviderId } from "@/server/providers/types";

export interface ModelOption {
  provider: AIProviderId;
  model: string;
  label: string;
  description?: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    provider: "openai",
    model: "gpt-4o-mini",
    label: "GPT-4o Mini",
    description: "Fast & affordable",
  },
  {
    provider: "openai",
    model: "gpt-4o",
    label: "GPT-4o",
    description: "Most capable OpenAI",
  },
  {
    provider: "anthropic",
    model: "claude-haiku-4-5-20251001",
    label: "Claude Haiku 4.5",
    description: "Fast & affordable",
  },
  {
    provider: "anthropic",
    model: "claude-sonnet-4-6",
    label: "Claude Sonnet 4.6",
    description: "Best speed + intelligence",
  },
  {
    provider: "gemini",
    model: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    description: "Fast Google model",
  },
  {
    provider: "gemini",
    model: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro",
    description: "Advanced reasoning",
  },
  {
    provider: "grok",
    model: "grok-4.3",
    label: "Grok 4.3",
    description: "xAI flagship",
  },
];

export const MODELS_BY_PROVIDER = AVAILABLE_MODELS.reduce(
  (acc, model) => {
    if (!acc[model.provider]) acc[model.provider] = [];
    acc[model.provider].push(model);
    return acc;
  },
  {} as Record<AIProviderId, ModelOption[]>
);

export const DEFAULT_COMPARISON_MODELS: ModelOption[] = [
  AVAILABLE_MODELS.find((m) => m.model === "gpt-4o-mini")!,
  AVAILABLE_MODELS.find((m) => m.model === "claude-haiku-4-5-20251001")!,
  AVAILABLE_MODELS.find((m) => m.model === "gemini-2.5-flash")!,
];
