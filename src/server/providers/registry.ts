import { AnthropicProvider } from "./anthropic.provider";
import { GeminiProvider } from "./gemini.provider";
import { grokProvider } from "./grok.provider";
import { OpenAIProvider } from "./openai.provider";
import type { AIProvider, AIProviderId } from "./types";

const providers = new Map<AIProviderId, AIProvider>();

let initialized = false;

export function initProviders(): void {
  if (initialized) return;
  registerProvider(new OpenAIProvider());
  registerProvider(new AnthropicProvider());
  registerProvider(new GeminiProvider());
  registerProvider(grokProvider);
  initialized = true;
}

export function registerProvider(provider: AIProvider): void {
  providers.set(provider.id, provider);
}

export function getProvider(id: AIProviderId): AIProvider {
  initProviders();
  const provider = providers.get(id);
  if (!provider) {
    throw new Error(`Provider "${id}" is not registered`);
  }
  return provider;
}

export function getAllProviders(): AIProvider[] {
  initProviders();
  return Array.from(providers.values());
}

export { PROVIDER_META, PROVIDER_LIST } from "@/config/providers";
