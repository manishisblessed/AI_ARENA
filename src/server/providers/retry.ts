const TRANSIENT_PATTERNS = [
  "503",
  "502",
  "500",
  "429",
  "service unavailable",
  "overloaded",
  "high demand",
  "rate limit",
  "too many requests",
  "timeout",
  "timed out",
  "etimedout",
  "econnreset",
  "fetch failed",
];

function isTransient(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return TRANSIENT_PATTERNS.some((p) => message.includes(p));
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retries a transient-failing async operation with exponential backoff.
 * Only retries errors that look transient (5xx, 429, timeouts, network).
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; baseDelayMs?: number } = {}
): Promise<T> {
  const retries = options.retries ?? 2;
  const baseDelayMs = options.baseDelayMs ?? 600;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === retries || !isTransient(error)) {
        throw error;
      }
      await delay(baseDelayMs * Math.pow(2, attempt));
    }
  }
  throw lastError;
}
