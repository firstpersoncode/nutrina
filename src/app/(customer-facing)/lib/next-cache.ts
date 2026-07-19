import 'server-only';
// Layer 2 — Next.js Data Cache (server-side, cross-request).
//
// `unstable_cache` persists a function's result in the Next.js Data Cache,
// keyed by `keyParts` + arguments and tagged for on-demand revalidation via
// `revalidateTag`. This is what enables ISR/static rendering and tag-based
// invalidation for database-backed reads (Rule 1 forbids server components
// from calling internal API routes, so `fetch` + `next.tags` is not an
// option here — `unstable_cache` is the correct primitive).
//
// Only public, cookie-independent reads are wrapped here. User-specific
// reads must never enter the shared Data Cache (they would leak across
// customers); those stay on the Redis layer (Layer 1) with user-scoped keys.
import { unstable_cache } from 'next/cache';

export interface NextCacheOptions {
  /** Tags for `revalidateTag` (purges this entry on demand). */
  tags: string[];
  /**
   * Fallback time-based revalidation in seconds. Acts as a safety net so
   * entries refresh even if a tag invalidation is missed. Defaults to 1h.
   */
  revalidate?: number;
}

/**
 * Wrap an async read in the Next.js Data Cache. The returned function has
 * the identical signature, so services compose it transparently with React's
 * per-request `cache()` for request-level deduplication.
 */
export function withNextCache<A extends unknown[], R>(
  fn: (...args: A) => Promise<R>,
  keyParts: readonly string[],
  opts: NextCacheOptions,
): (...args: A) => Promise<R> {
  const cached = unstable_cache(
    async (...args: A) => fn(...args),
    [...keyParts],
    {
      tags: opts.tags,
      revalidate: opts.revalidate ?? 3600,
    },
  );
  return cached as (...args: A) => Promise<R>;
}
