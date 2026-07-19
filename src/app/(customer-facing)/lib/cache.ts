import 'server-only';
// Layer 1 — Redis database-result cache.
//
// A single reusable `cache(key, ttl, fn, tags?)` helper backs every
// repository read. `key` is a stable, human-readable prefix (Rule 6); the
// call arguments are hashed into the stored key for uniqueness. Redis access
// is fully abstracted so callers never touch the client. Failures degrade
// gracefully: when Redis is unavailable the wrapped function runs directly
// against the database (see the catch-all in `cache`), so the cache layer is
// never a hard dependency.
import { Redis } from '@upstash/redis';
import IORedis from 'ioredis';
import { stableHash } from '@/app/(customer-facing)/lib/cacheKeys';

const NAMESPACE = 'nutrina:cache';
const TAG_NAMESPACE = 'nutrina:tag';

type RedisLike = Redis | IORedis;
type CacheState = { redis?: RedisLike };
const g = globalThis as unknown as { __customerCache?: CacheState };
const state: CacheState = (g.__customerCache ??= {});

const isLocalhost =
  !process.env.REDIS_URL || process.env.REDIS_URL.includes('localhost');

function getRedis(): RedisLike {
  if (!state.redis) {
    if (isLocalhost) {
      const client = new IORedis(
        process.env.REDIS_URL || 'redis://localhost:6379',
      );
      // Swallow connection errors so a missing Redis doesn't crash the
      // process — `cache` already falls back to the DB on any thrown error.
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

// --- upstash / ioredis adapter -------------------------------------------

async function adapterGet(key: string): Promise<string | null> {
  const r = getRedis();
  return (await r.get(key)) as string | null;
}

async function adapterSet(
  key: string,
  value: string,
  ttlSeconds: number,
): Promise<void> {
  const r = getRedis();
  if (isLocalhost) {
    await (r as IORedis).set(key, value, 'EX', ttlSeconds);
  } else {
    await (r as Redis).set(key, value, { ex: ttlSeconds });
  }
}

async function adapterSadd(
  setKey: string,
  member: string,
  ttlSeconds: number,
): Promise<void> {
  const r = getRedis() as unknown as {
    sadd: (k: string, m: string) => Promise<number>;
    expire: (k: string, s: number) => Promise<number>;
  };
  await r.sadd(setKey, member);
  // Refresh the index TTL so it always outlives its newest member.
  await r.expire(setKey, Math.max(ttlSeconds + 3600, 86400));
}

async function adapterSmembers(setKey: string): Promise<string[]> {
  const r = getRedis() as unknown as {
    smembers: (k: string) => Promise<string[] | null>;
  };
  return (await r.smembers(setKey)) ?? [];
}

async function adapterDel(keys: string[]): Promise<void> {
  if (!keys.length) return;
  const r = getRedis() as unknown as {
    del: (...k: string[]) => Promise<number>;
  };
  await r.del(...keys);
}

// --- public API -----------------------------------------------------------

/** Tags may be static (collection-level) or derived per-call (per-record). */
type TagSpec<A> = string[] | ((args: A) => string[]);

/**
 * Wrap an async read so it is served from Redis on cache hits and populated
 * on misses. This is the single caching primitive every repository uses
 * (Rule 5 — no duplicated caching code).
 *
 * @param key        Stable key prefix (Rule 6); call args are hashed in.
 * @param ttlSeconds Time-to-live for the cached value.
 * @param fn         The database read to run on a miss.
 * @param tags       Tags indexed in Redis for efficient, scan-free
 *                   invalidation via `invalidateTags`. Pass a function for
 *                   per-record tags (e.g. `product:${code}`).
 */
export function cache<A extends unknown[], R>(
  key: string,
  ttlSeconds: number,
  fn: (...args: A) => Promise<R>,
  tags: TagSpec<A> = [],
): (...args: A) => Promise<R> {
  return async (...args: A): Promise<R> => {
    try {
      const suffix = args.length ? `:${stableHash(args)}` : '';
      const cacheKey = `${NAMESPACE}:${key}${suffix}`;
      const tagList =
        typeof tags === 'function' ? (tags as (a: A) => string[])(args) : tags;

      const hit = await adapterGet(cacheKey);
      if (hit !== null && hit !== undefined) {
        return JSON.parse(hit) as R;
      }

      const value = await fn(...args);

      // Don't cache misses (null/undefined) so newly-created records appear
      // on the next read instead of being shadowed by a cached "not found".
      if (value !== null && value !== undefined) {
        await adapterSet(cacheKey, JSON.stringify(value), ttlSeconds).catch(
          () => {},
        );
        for (const tag of tagList) {
          await adapterSadd(
            `${TAG_NAMESPACE}:${tag}`,
            cacheKey,
            ttlSeconds,
          ).catch(() => {});
        }
      }

      return value;
    } catch {
      // Redis unavailable — serve directly from the DB.
      return fn(...args);
    }
  };
}

/**
 * Invalidate every cache entry indexed under any of the given tags.
 * Uses a Redis SET-per-tag index (no `KEYS` scan), so it stays O(members)
 * regardless of total cache size.
 */
export async function invalidateTags(...tags: string[]): Promise<void> {
  try {
    for (const tag of tags) {
      const setKey = `${TAG_NAMESPACE}:${tag}`;
      const members = await adapterSmembers(setKey);
      if (members.length) await adapterDel(members);
      await adapterDel([setKey]);
    }
  } catch {
    // Redis unavailable — nothing to invalidate. Next.js revalidation
    // (revalidateTag/revalidatePath) still runs independently.
  }
}
