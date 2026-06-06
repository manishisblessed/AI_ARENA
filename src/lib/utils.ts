import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatCost(cost: number | null | undefined): string {
  if (cost == null) return "—";
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(3)}`;
}

export function friendlyProviderError(raw: string | undefined | null): string {
  if (!raw) return "This model failed to respond. Please try again.";
  const lower = raw.toLowerCase();

  if (lower.includes("503") || lower.includes("service unavailable") || lower.includes("overloaded") || lower.includes("high demand")) {
    return "This model is experiencing high demand right now. Please try again in a moment.";
  }
  if (lower.includes("429") || lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Rate limit reached for this provider. Please wait a moment and try again.";
  }
  if (lower.includes("timeout") || lower.includes("timed out") || lower.includes("etimedout")) {
    return "The model took too long to respond. Please try again.";
  }
  if (lower.includes("api key") || lower.includes("unauthorized") || lower.includes("401") || lower.includes("invalid x-api-key")) {
    return "This provider isn't configured correctly. Check the API key in settings.";
  }
  if (lower.includes("quota") || lower.includes("insufficient") || lower.includes("billing") || lower.includes("credit")) {
    return "This provider's quota or billing limit was reached.";
  }
  if (lower.includes("safety") || lower.includes("blocked") || lower.includes("content filter")) {
    return "The response was blocked by the provider's safety filters.";
  }
  if (lower.includes("not found") || lower.includes("404") || lower.includes("does not exist")) {
    return "This model is no longer available from the provider.";
  }
  if (lower.includes("network") || lower.includes("fetch failed") || lower.includes("econnreset")) {
    return "Network error reaching the provider. Please try again.";
  }
  return "This model failed to respond. Please try again.";
}
