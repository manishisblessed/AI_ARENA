import { getRedis, isRedisAvailable } from "@/lib/redis";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const memoryStore = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
}

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const redis = getRedis();

  if (redis && isRedisAvailable()) {
    try {
      const windowKey = `ratelimit:${key}:${Math.floor(Date.now() / windowMs)}`;
      const count = await redis.incr(windowKey);
      if (count === 1) {
        await redis.pexpire(windowKey, windowMs);
      }
      const ttl = await redis.pttl(windowKey);
      return {
        success: count <= limit,
        remaining: Math.max(0, limit - count),
        reset: Date.now() + (ttl > 0 ? ttl : windowMs),
      };
    } catch {
      // Fall through to in-memory rate limiting if Redis fails
    }
  }

  const now = Date.now();
  let entry = memoryStore.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    memoryStore.set(key, entry);
  }

  entry.count += 1;

  return {
    success: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    reset: entry.resetAt,
  };
}

export function getRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.reset),
  };
}
