export const AI_PROVIDER_IDS = [
  "openai",
  "anthropic",
  "gemini",
  "grok",
] as const;

export type AIProviderIdConstant = (typeof AI_PROVIDER_IDS)[number];
