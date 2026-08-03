# Multi-Layer Caching Architecture

This document describes the production caching architecture for the
`(customer-facing)` module. It implements the initiative in
[`CACHING_INITIATIVE.md`](./CACHING_INITIATIVE.md) as five composable layers
plus a unified invalidation strategy.

## Data flow

```
Server Component
      │
      ▼
api/customer/<domain>/server.ts   ← Layer 2 (React cache() + Next.js Data Cache)
      │
      ▼
api/customer/<domain>/repositories/*.ts   ← Layer 1 (Redis)
      │
      ▼
Database (PostgreSQL)
```

Client components fetch through `api/customer/<domain>/(routes)/client.ts`
(Layer 5) which hit `api/customer/<domain>/(routes)/route.ts` handlers that
return HTTP cache headers (Layer 3 + 4). Server components never call
internal API routes (Rule 1) — they go through `server.ts` → repository stack
directly (in-process, no HTTP roundtrip).

## The five layers

### Layer 1 — Redis database-result cache

- **File:** `lib/cache.ts`
- **Primitive:** `cache(key, ttl, fn, tags?)`
  - `key` — stable, human-readable prefix from `lib/cacheKeys.ts` (Rule 6).
    Call arguments are hashed (`stableHash`) into the stored key for
    uniqueness.
  - `ttl` — per-entity TTL from `cacheTtl`.
  - `tags` — logical tags indexed in Redis (SET-per-tag) for scan-free
    invalidation. May be a static array (collection-level) or a function
    (per-record, e.g. `product:${code}`).
- **Invalidation:** `invalidateTags(...tags)` — deletes all keys indexed
  under each tag. Uses `SMEMBERS` + `DEL`, never `KEYS *`.
- **Resilience:** any Redis error falls back to running `fn` directly
  against the database; the cache layer is never a hard dependency.
- **Convention:** every repository read is wrapped in `cache(...)`. Writes
  (`create*`, `update*`, `delete*`) are uncached.

### Layer 2 — Next.js server-side cache

- **File:** `lib/next-cache.ts`
- **Primitive:** `withNextCache(fn, keyParts, { tags, revalidate })`
  built on Next.js `unstable_cache`.
- **Scope:** only **public, cookie-independent** reads are wrapped here
  (catalog: products, promos, blogs, pages, site-config, payment-methods).
  User-specific reads stay on Layer 1 only — placing them in the shared
  Next.js Data Cache would leak data across customers.
- **Composition:** services compose `withNextCache` inside React's
  `cache()` for per-request deduplication: `cache(withNextCache(...))`.
  A Data-Cache miss still hits the Redis layer (Layer 1), so a cold Next.js
  cache does not reach the database.
- **Tags:** each wrapped read declares the same tags used by Layer 1, so a
  single `revalidate({ tags })` purges both layers. A 1-hour `revalidate`
  fallback acts as a safety net if a tag invalidation is missed.

### Layer 3 — API response cache (CDN)

- **File:** `lib/http.ts` — `cachedOk(data, { sMaxage, swr, maxAge })`.
- **Applied to:** every public-catalog GET route handler
  (`api/customer/<domain>/(routes)/route.ts`).
- Emits `Cache-Control: public, max-age=<browser>, s-maxage=<CDN>,
  stale-while-revalidate=<swr>`. CDN serves fresh for `s-maxage`, then
  stale-while-revalidate in the background.

### Layer 4 — Browser cache

- Same `Cache-Control` header governs the browser (`max-age`). Catalog
  routes use a short `maxAge` (60s) so the browser reuses the response
  briefly without fighting the CDN's SWR window. `lib/http.ts` ensures
  the two never conflict.
- **`no-store` responses:** user-specific GET routes use
  `noStoreOk(data)` → `Cache-Control: private, no-store`, so customer
  data is never cached by a shared CDN or the browser.

### Layer 5 — React Query cache

- **Files:** `lib/query-keys.ts` (key factory), `lib/query.ts`
  (`useApiQuery` helper), `components/query-provider.tsx` (defaults).
- **Keys:** centralised in `queryKeys` so hooks share tuples and
  invalidations are targeted. Key prefixes mirror the server tags
  (`orders`, `refunds`, `customer`).
- **Defaults** (`QueryProvider`): `staleTime` 60s, `gcTime` 5m,
  `refetchOnWindowFocus: false`, `retry: 1`.
- **Invalidation:** hooks call
  `queryClient.invalidateQueries({ queryKey })` with the specific key
  (not a broad `invalidateQueries()`) on mutation success.

## Cache invalidation

- **Orchestrator:** `lib/cache-invalidation.ts` → `revalidate({ tags, paths })`.
  Runs the mandatory flow:
  1. `invalidateTags(...)` — purges Layer 1 (Redis).
  2. `revalidateTag(tag)` — purges Layer 2 (Next.js Data Cache).
  3. `revalidatePath(path)` — purges the Full Route Cache (on-demand ISR).
- **Where it's called:** every mutating route handler
  (`POST`/`PATCH`/`DELETE`) calls `revalidate(...)` after the DB write:
  - customer create/update, address CRUD → `cacheTags.customer(id)`
  - order create → `cacheTags.order(invoiceCode)` + `cacheTags.customer(id)`
  - payment method / gateway ref → `cacheTags.orders`
  - payment webhook → `cacheTags.orders`
  - refund request → `cacheTags.refunds` + `cacheTags.refund(orderId)`
  - refund verify → `cacheTags.orders` + `cacheTags.refunds` + per-order tags
- **On-demand (external):** catalog content is often mutated by other
  modules (admin dashboard). The secret-protected route
  `POST /api/customer/revalidate` accepts `{ tags, paths }` and
  runs the same `revalidate(...)` flow. Tags are whitelisted via
  `TAG_ALIASES` to prevent purging unrelated entries.
  - Auth: `Authorization: Bearer <REVALIDATE_SECRET>` env var.

## Key & tag registry

All keys and tags live in `lib/cacheKeys.ts`:

- `cacheKeys.<entity>.<scope>` — Redis key prefixes (Rule 6).
- `cacheTags.<collection>` / `cacheTags.<entity>(id)` — shared tag strings
  used by both Layer 1 (`invalidateTags`) and Layer 2 (`revalidateTag`).
- `cacheTtl.<entity>` — TTL policy (seconds). Public catalog is long-lived
  (1h); user-specific data is short (60s); search is 60s.
- `nextCacheKeyParts.<entity>.<scope>` — Next.js Data Cache key parts,
  mirroring the Redis keys.

## Architectural rules compliance

| Rule | Status |
|------|--------|
| 1. Server components never call internal API routes | `server.ts` calls repositories directly, in-process |
| 2. API routes contain no business logic | `route.ts` delegates to repositories; routes only validate + set headers |
| 3. All DB access through service/repository layer | Repositories are the only `@/db` importers |
| 4. Redis logic abstracted | Only `lib/cache.ts` touches the Redis client |
| 5. Reusable `cache(key, ttl, fn, tags?)` helper | Single primitive in `lib/cache.ts` |
| 6. Consistent key naming | All keys/tags in `lib/cacheKeys.ts` |

## Files

| File | Layer | Purpose |
|------|-------|---------|
| `lib/cache.ts` | 1 | Redis `cache()` + `invalidateTags()` |
| `lib/cacheKeys.ts` | 1, 2 | Key prefixes, tags, TTLs, hash helper |
| `lib/next-cache.ts` | 2 | `withNextCache()` (Next.js Data Cache) |
| `lib/cache-invalidation.ts` | all | `revalidate({ tags, paths })` orchestrator |
| `lib/http.ts` | 3, 4 | `cachedOk` / `noStoreOk` / `cacheHeaders` |
| `lib/query-keys.ts` | 5 | React Query key factory |
| `lib/query.ts` | 5 | `useApiQuery` helper |
| `components/query-provider.tsx` | 5 | QueryClient defaults |
| `api/customer/<domain>/repositories/*.ts` | 1 | DB reads wrapped in `cache(...)` |
| `api/customer/<domain>/server.ts` | 2 | Public catalog wrapped in `withNextCache` |
| `api/customer/<domain>/(routes)/route.ts` | 3, 4 | GET handlers set cache headers |
| `api/customer/<domain>/(routes)/client.ts` | 5 | React Query hooks (shared keys) |

## Extending (new feature)

1. Add key/tag/TTL entries to `lib/cacheKeys.ts`.
2. Create a repository in `api/customer/<domain>/repositories/` wrapping reads
   in `cache(...)`.
3. Create/extend `api/customer/<domain>/server.ts` — wrap public reads in
   `withNextCache(...)` + React `cache()`.
4. Add a GET route handler returning `cachedOk(...)` (or `noStoreOk` for
   user-specific data).
5. Call `revalidate({ tags })` in any mutating route handler.
6. For client fetching, add a hook in the path-appropriate `client.ts` using
   `useApiQuery` + `queryKeys` (centralized in `lib/query-keys.ts`).

No feature needs to reinvent caching.
