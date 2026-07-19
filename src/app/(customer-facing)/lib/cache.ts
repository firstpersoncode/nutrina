import 'server-only';
// import Redis from "ioredis";
import { Redis } from '@upstash/redis';
import IORedis from 'ioredis';

const VALUE_TTL_S = 7 * 24 * 60 * 60; // GC for superseded version keys only

// Singletons on globalThis so dev HMR doesn't leak connections/timers.
type CacheState = { redis?: Redis | IORedis; watcherStarted?: boolean };
const g = globalThis as unknown as { __customerCache?: CacheState };
const state: CacheState = (g.__customerCache ??= {});

const isLocalhost =
  !process.env.REDIS_URL || process.env.REDIS_URL.includes('localhost');

function getRedis(): Redis | IORedis {
  if (!state.redis) {
    if (isLocalhost) {
      const client = new IORedis(
        process.env.REDIS_URL || 'redis://localhost:6379',
      );
      // Swallow connection errors so a missing Redis doesn't crash the
      // process — withCache already falls back to the DB on any thrown error.
      client.on('error', () => {});
      state.redis = client;
    } else {
      state.redis = new Redis({
        url: process.env.REDIS_URL,
        token: process.env.REDIS_TOKEN,
        enableTelemetry: false,
      });
    }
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
      if (hit !== null) {
        return JSON.parse(hit as string) as R;
      }

      const value = await fn(...args);
      if (isLocalhost) {
        r.set(cacheKey, JSON.stringify(value), 'EX', VALUE_TTL_S);
      } else {
        await (r as {set: Redis["set"]}).set(cacheKey, JSON.stringify(value), {
          ex: VALUE_TTL_S,
        });
      }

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
      if (keys.length) r.del(...keys);
    });
  } catch {
    // Redis unavailable — nothing to invalidate.
  }
}
