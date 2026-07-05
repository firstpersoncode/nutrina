import "server-only";
import Redis from "ioredis";

const VALUE_TTL_S = 7 * 24 * 60 * 60; // GC for superseded version keys only

// Singletons on globalThis so dev HMR doesn't leak connections/timers.
type CacheState = { redis?: Redis; watcherStarted?: boolean };
const g = globalThis as unknown as { __customerCache?: CacheState };
const state: CacheState = (g.__customerCache ??= {});

function getRedis(): Redis {
  if (!state.redis) {
    state.redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
    // Swallow connection errors; commands reject and we fall back to the DB.
    state.redis.on("error", () => {});
  }
  return state.redis;
}

/** Wrap a read fn: served from Redis, invalidated when its domains change. */
export function withCache<A extends unknown[], R>(
  key: string,
  fn: (...args: A) => Promise<R>,
): (...args: A) => Promise<R> {
  return async (...args: A): Promise<R> => {
    try {
      const r = getRedis();
      const cacheKey = `nutrina:cache:${key}:${JSON.stringify(args)}`;

      const hit = await r.get(cacheKey);
      if (hit !== null) return JSON.parse(hit) as R;

      const value = await fn(...args);
      await r.set(cacheKey, JSON.stringify(value), "EX", VALUE_TTL_S);
      return value;
    } catch {
      // Redis unavailable — serve directly from the DB.
      return fn(...args);
    }
  };
}

export function invalidateCache(key: string): void {
  try {
    const r = getRedis();
    r.keys(`nutrina:cache:${key}:*`).then((keys) => {
      if (keys.length) r.del(keys);
    });
  } catch {
    // Redis unavailable — nothing to invalidate.
  }
}