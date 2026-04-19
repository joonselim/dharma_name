import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasRedis =
  !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

const redis = hasRedis ? Redis.fromEnv() : null;

const hourly = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "1 h"),
      prefix: "dharma:hour",
      analytics: true,
    })
  : null;

const daily = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(20, "24 h"),
      prefix: "dharma:day",
      analytics: true,
    })
  : null;

// Fallback in-memory limiter for local dev without Upstash.
// Note: resets on cold start and doesn't share across serverless instances —
// Upstash is required in production.
const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

function memoryLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const existing = memoryBuckets.get(key);
  if (!existing || existing.resetAt < now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, reset: now + windowMs };
  }
  if (existing.count >= limit) {
    return { success: false, remaining: 0, reset: existing.resetAt };
  }
  existing.count += 1;
  return {
    success: true,
    remaining: limit - existing.count,
    reset: existing.resetAt,
  };
}

export async function checkRateLimit(ip: string) {
  if (hourly && daily) {
    const [h, d] = await Promise.all([hourly.limit(ip), daily.limit(ip)]);
    if (!h.success) {
      return {
        success: false as const,
        reason: "hourly" as const,
        reset: h.reset,
      };
    }
    if (!d.success) {
      return {
        success: false as const,
        reason: "daily" as const,
        reset: d.reset,
      };
    }
    return { success: true as const };
  }

  const h = memoryLimit(`h:${ip}`, 5, 60 * 60 * 1000);
  if (!h.success)
    return { success: false as const, reason: "hourly" as const, reset: h.reset };
  const d = memoryLimit(`d:${ip}`, 20, 24 * 60 * 60 * 1000);
  if (!d.success)
    return { success: false as const, reason: "daily" as const, reset: d.reset };
  return { success: true as const };
}

export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const real = headers.get("x-real-ip");
  if (real) return real;
  return "anonymous";
}
