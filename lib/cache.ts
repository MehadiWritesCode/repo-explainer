import { env } from "@/lib/env";

type Entry = { value: unknown; expiresAt: number };

const MAX_MEM_ENTRIES = 300;
const mem = new Map<string, Entry>();
const inflight = new Map<string, Promise<unknown>>();

export function hasRedis(): boolean {
  return Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
}

/** Upstash REST API: send one Redis command as a JSON array. */
export async function redisCommand(cmd: (string | number)[]): Promise<unknown> {
  const res = await fetch(env.UPSTASH_REDIS_REST_URL as string, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cmd),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const json = (await res.json()) as { result?: unknown; error?: string };
  if (json.error) throw new Error(json.error);
  return json.result;
}

function memGet<T>(key: string): T | undefined {
  const entry = mem.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    mem.delete(key);
    return undefined;
  }
  return entry.value as T;
}

function memSet(key: string, value: unknown, ttlMs: number): void {
  if (mem.size >= MAX_MEM_ENTRIES && !mem.has(key)) {
    const oldest = mem.keys().next().value;
    if (oldest !== undefined) mem.delete(oldest);
  }
  mem.set(key, { value, expiresAt: Date.now() + ttlMs });
}

/** persist=true → also read from Redis (shared, survives restarts). */
export async function cacheGet<T>(
  key: string,
  persist = false,
): Promise<T | undefined> {
  const local = memGet<T>(key);
  if (local !== undefined) return local;
  if (!persist || !hasRedis()) return undefined;

  try {
    const raw = await redisCommand(["GET", key]);
    if (typeof raw !== "string") return undefined;
    const value = JSON.parse(raw) as T;
    memSet(key, value, 5 * 60 * 1000);
    return value;
  } catch (err) {
    console.warn("Cache read failed (continuing without cache):", err);
    return undefined;
  }
}

export async function cacheSet<T>(
  key: string,
  value: T,
  ttlMs: number,
  persist = false,
): Promise<void> {
  memSet(key, value, ttlMs);
  if (!persist || !hasRedis()) return;

  try {
    await redisCommand([
      "SET",
      key,
      JSON.stringify(value),
      "EX",
      Math.max(1, Math.floor(ttlMs / 1000)),
    ]);
  } catch (err) {
    console.warn("Cache write failed (continuing):", err);
  }
}

/** Dedupes concurrent requests for the same key while a fetch is in flight. */
export async function cacheGetOrSet<T>(
  key: string,
  ttlMs: number,
  fn: () => Promise<T>,
  persist = false,
): Promise<T> {
  const cached = await cacheGet<T>(key, persist);
  if (cached !== undefined) return cached;

  const existing = inflight.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = fn()
    .then(async (value) => {
      await cacheSet(key, value, ttlMs, persist);
      return value;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

export const CACHE_TTL = {
  REPO_TREE_MS: 10 * 60 * 1000,
  ANALYSIS_MS: 7 * 24 * 60 * 60 * 1000,
  LAST_GOOD_MS: 30 * 24 * 60 * 60 * 1000,
  TRANSLATION_MS: 30 * 24 * 60 * 60 * 1000,
} as const;
