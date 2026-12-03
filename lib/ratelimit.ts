import { hasRedis, redisCommand } from "@/lib/cache";

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
};

const memHits = new Map<string, { count: number; resetAt: number }>();

/** Fixed-window limiter. Uses Redis when configured, otherwise in-memory. */
export async function checkRateLimit(
  id: string,
  limit: number,
  windowSec: number,
): Promise<RateLimitResult> {
  const key = `rl:${id}`;

  if (hasRedis()) {
    try {
      const count = Number(await redisCommand(["INCR", key]));
      let ttl = Number(await redisCommand(["TTL", key]));
      if (!(ttl > 0)) {
        await redisCommand(["EXPIRE", key, windowSec]);
        ttl = windowSec;
      }
      return {
        ok: count <= limit,
        remaining: Math.max(0, limit - count),
        retryAfterSec: ttl,
      };
    } catch (err) {
      console.warn("Redis rate limit failed, using memory:", err);
    }
  }

  const now = Date.now();
  if (memHits.size > 5000) {
    for (const [k, v] of memHits) if (v.resetAt < now) memHits.delete(k);
  }
  let entry = memHits.get(key);
  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + windowSec * 1000 };
    memHits.set(key, entry);
  }
  entry.count += 1;
  return {
    ok: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
  };
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get("x-nf-client-connection-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
