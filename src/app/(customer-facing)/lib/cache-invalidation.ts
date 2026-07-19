import 'server-only';
// Cache invalidation orchestrator.
//
// Implements the mandatory invalidation flow:
//   1. Update database (done by the mutating route/repository).
//   2. Remove Redis cache (Layer 1) — `invalidateTags`.
//   3. Revalidate Next.js cache (Layer 2) — `revalidateTag`.
//   4. Revalidate affected pages (Full Route Cache) — `revalidatePath`.
//
// `revalidateTag` / `revalidatePath` may only be called from a Route Handler
// or Server Action, which is exactly where mutations run, so this helper is
// invoked at the end of every mutating route handler.
import { revalidatePath, revalidateTag } from 'next/cache';
import { invalidateTags } from '@/app/(customer-facing)/lib/cache';

export interface RevalidateOptions {
  /** Tags to purge from Redis (Layer 1) and Next.js Data Cache (Layer 2). */
  tags?: string[];
  /** Path(s) to revalidate in the Full Route Cache (on-demand ISR). */
  paths?: string[];
  /** Path revalidation scope. Defaults to `'page'`. */
  pathType?: 'layout' | 'page';
}

/**
 * Purge every cache layer for the given tags and/or paths. Each step is
 * best-effort: a Redis failure does not block Next.js revalidation, and an
 * unknown tag/path is ignored rather than thrown.
 */
export async function revalidate({
  tags = [],
  paths = [],
  pathType = 'page',
}: RevalidateOptions): Promise<void> {
  if (tags.length) {
    // Layer 1 — Redis (non-fatal).
    await invalidateTags(...tags).catch(() => {});
    // Layer 2 — Next.js Data Cache.
    for (const tag of tags) {
      try {
        revalidateTag(tag);
      } catch {
        // unknown tag — ignore
      }
    }
  }
  for (const path of paths) {
    try {
      revalidatePath(path, pathType);
    } catch {
      // unknown path — ignore
    }
  }
}
