import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}
export function created<T>(data: T): NextResponse {
  return NextResponse.json(data, { status: 201 });
}
export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}
export function errorResponse(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function handle(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ZodError) {
      return errorResponse(err.issues.map((i) => i.message).join(", "), 422);
    }
    const message = err instanceof Error ? err.message : "Internal error";
    console.error("[route error]", err);
    return errorResponse(message, 500);
  }
}

// Layer 3 (CDN) + Layer 4 (browser) — HTTP cache-control headers.
// `s-maxage` governs the shared/CDN cache; `max-age` governs the browser
// cache. Public catalog reads expose a short browser max-age plus a longer
// stale-while-revalidate window so the CDN can serve fresh-ish content while
// revalidating in the background.

export interface CacheControlOpts {
  /** Shared/CDN cache lifetime in seconds (s-maxage). */
  sMaxage?: number;
  /** Stale-while-revalidate window in seconds. */
  swr?: number;
  /** Browser cache lifetime in seconds (max-age). Defaults to 0. */
  maxAge?: number;
  /** If true, emit `private, no-store` (never cache). */
  private?: boolean;
}

export function cacheHeaders(opts: CacheControlOpts = {}): HeadersInit {
  if (opts.private) {
    return { "Cache-Control": "private, no-store" };
  }
  const parts = ["public", `max-age=${opts.maxAge ?? 0}`];
  if (opts.sMaxage !== undefined) parts.push(`s-maxage=${opts.sMaxage}`);
  if (opts.swr !== undefined) parts.push(`stale-while-revalidate=${opts.swr}`);
  return { "Cache-Control": parts.join(", ") };
}

/** Return JSON with CDN + browser cache headers (Layer 3 & 4). */
export function cachedOk<T>(data: T, opts: CacheControlOpts = {}): NextResponse {
  return ok(data, { headers: cacheHeaders(opts) });
}

/** Return JSON with `private, no-store` — for user-specific responses. */
export function noStoreOk<T>(data: T): NextResponse {
  return ok(data, { headers: cacheHeaders({ private: true }) });
}

export interface Paginated<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function paginated<T>(data: T[], total: number, page: number, pageSize: number): Paginated<T> {
  return { data, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
