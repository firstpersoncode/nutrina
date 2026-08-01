# Customer-Facing Module

The public storefront of the application: product browsing, blog, promo pages,
checkout, order tracking, and customer authentication. This module is the source
of truth for the standard module structure used across the app (operational-dashboard
and delivery-dashboard follow the same domain-per-folder convention, documented in
their own `docs/MODULE_STRUCTURE.md`).

**A domain equals a schema table** (`src/db/schema.ts`), not a URL grouping. A
table that only references another table's `id` with no independent lifecycle
(e.g. `addresses` → `customers`) is a nested path inside the owning domain, not
its own top-level folder. A handful of domain-shaped folders aren't backed by a
single schema table at all (`search`, `revalidate`, `entity-refs`) —
they're pragmatic exceptions kept at the same tier because they behave like a
domain (their own route/hook), documented explicitly below. Third-party platform
integrations (no schema table, no ownership by any one domain) live separately
under `api/customer/integration/<platform>/<service>/`.

## Module layout

```
src/app/(customer-facing)/
├── (pages)/          Next.js route segments that render server components
│   ├── [...slug]/    Dynamic CMS page rendering
│   ├── blog/[slug]/
│   ├── products/[id]/
│   └── promo/[id]/
├── api/
│   └── customer/
│       ├── <domain>/                 One folder per schema-table domain
│       │   ├── (routes)/             Next.js Route Handlers (URL group: transparent)
│       │   │   ├── route.ts          Thin HTTP layer
│       │   │   ├── client.ts         "use client" hooks for THIS path only (root)
│       │   │   └── <path>/           Nested path (e.g. address, token, request, verify)
│       │   │       ├── route.ts
│       │   │       ├── client.ts     Hooks for this path only
│       │   │       └── lib/          Path-local helpers (only this path uses them)
│       │   ├── lib/                  Domain-root helpers (only if domain-wide, not path-local)
│       │   ├── repositories/         Pure DB access (drizzle) for this domain
│       │   │   └── <domain>.ts
│       │   └── server.ts             Domain-root, NOT split by path — direct
│       │                             in-process repository access (React `cache()` +
│       │                             `withNextCache`) for Server Components, no HTTP
│       ├── integration/              NOT schema domains — third-party platforms,
│       │   │                         organized by platform/service. A route
│       │   │                         belongs here (not a data domain) when its
│       │   │                         entire reason for existing is talking to
│       │   │                         that platform, even if it also touches a
│       │   │                         domain's data as a side effect (submit
│       │   │                         reads pages/features formConfig, but its
│       │   │                         job start-to-finish is "get this into
│       │   │                         Google Sheets").
│       │   ├── google/google-sheets/(routes)/submit/route.ts, lib/google-sheets.ts
│       │   ├── r2/uploads/(routes)/presign/route.ts, lib/storage.ts
│       │   └── midtrans/(routes)/webhook/route.ts, lib/payment-status.ts
│       └── ...
├── components/       Flat shared UI (header, footer, cards, pager, providers)
├── containers/       Server-component wrappers: data fetch → template selection
├── lib/              Flat reusable utilities (no DB access): api-client.ts,
│                     query.ts (useApiQuery), query-keys.ts (centralized query
│                     keys), cacheKeys.ts (centralized cache tags), types.ts
│                     (schema-inferred public types), customer-session.ts, ...
├── styles/           Global CSS
└── templates/        Renderable React templates keyed by name (the render layer)
```

Domains present today: `admin-config`, `blogs`, `customers` (+ nested `address`,
`token`), `entity-refs`, `features`, `orders`, `pages`, `payment-methods`,
`payments` (+ nested `method`), `products`, `promos`, `refunds` (+ nested
`request`/`verify`, and a nested `otps` repository), `search`, `site-config`.
`revalidate` is generic cache-purge infra (bearer-secret protected), not a domain.

## Layers and their rules

### 1. Pages — `(pages)/`

Next.js route segments rendered as server components. A page is intentionally
thin: it delegates to a **container** (see below) which performs the data
fetch and picks the right template. Pages should never import repositories
or `@/db` directly — they go through a domain's `server.ts`.

### 2. API — `api/customer/`

#### 2a. Routes — `api/customer/<domain>/(routes)/`

The `(routes)` group is transparent — it does not affect URLs. All routes
(what used to be split across `client/v1` and `server/v1`) now live at a single
flat `/api/customer/<domain>/...` — there is no audience segment in the URL.

- `route.ts` — thin HTTP layer: validate (zod), call repository functions,
  format the response with `ok` / `errorResponse` / `handle`.
- `client.ts` — `"use client"` React Query hook(s) for **that exact path
  only**, colocated with the `route.ts` they call (mirrors the
  operational-dashboard convention). A domain-root `client.ts` has the
  root-path hooks; `<path>/client.ts` has that nested path's hooks only.
  Shared local response-shape types/interfaces (not query keys — see below)
  that multiple split files need stay in the root `client.ts`, imported via
  relative path from nested files.
- Query keys are **centralized** in `lib/query-keys.ts` (the `queryKeys`
  object) — never per-domain factories, never duplicated. Every `client.ts`
  file imports `queryKeys` from that one absolute path.
- Cache tags (`cacheTags`, `nextCacheKeyParts`) are centralized in
  `lib/cacheKeys.ts` — same rule.
- Path-local helpers (e.g. `refunds/(routes)/verify/lib/code.ts`,
  `customers/(routes)/token/lib/safePath.ts`) stay colocated with the path
  that uses them, not in the domain-root `lib/`.

#### 2b. Domain-root server access — `api/customer/<domain>/server.ts`

A single file per domain (never split by path) exporting React `cache()` +
`withNextCache`-wrapped repository calls, for direct in-process use by Server
Components — no HTTP roundtrip. This is what used to be called
`services/server.<domain>.ts`. Since RSC pages call these functions directly
rather than hitting a specific route, there's no "path" to split by; keep it
whole per domain.

#### 2c. Repositories — `api/customer/<domain>/repositories/`

Pure database access for that domain. Rules:
- Import `"server-only"`, `@/db`, `drizzle-orm`, and `@/db/schema` here — and
  **only** here in the data path.
- Export typed query functions and inferred row types.
- A child table with no independent lifecycle merges into the owning domain's
  repository file or a sibling file in the same `repositories/` folder (e.g.
  `refunds/repositories/otps.ts` — used only by refunds' verify flow in this
  module, so it's nested here rather than made its own domain; contrast with
  operational-dashboard, where the equivalent table is used by two different
  domains and does get its own `otps` domain).

Only `route.ts` and that domain's own `server.ts` may import from a domain's
repositories — cross-domain repository imports are a sanctioned exception only
when explicitly documented (e.g. `payments/server.ts` importing
`payment-methods/repositories/payment-methods.ts` directly, since
`payment-methods` has no routes of its own in this module).

#### 2d. Pragmatic non-schema domains

- **`entity-refs`** — repo-only, no routes. Resolves `{ __entity, codes }`
  reference nodes embedded in `pages`/`features` `content` JSON by querying
  `products`/`promos`/`blogs`. Cross-domain by nature; imported directly by
  `pages/server.ts` and `features/server.ts`.
- **`search`** — queries `products`/`promos`/`blogs` jointly; kept
  domain-shaped because it has its own route + `client.ts` hook.
- **`revalidate`** — `api/customer/revalidate/(routes)/route.ts`, generic
  bearer-secret-protected cache-purge infra called externally (CMS/admin) —
  not a domain, no schema table, no client.ts.

#### 2e. Integrations — `api/customer/integration/<platform>/<service>/`

Whole endpoints whose entire reason for existing is talking to a third-party
platform live here in full (route.ts included), not just the platform-specific
helper lib — mirrors how a route stays domain-owned when it's really about
*your* data:
- `google/google-sheets/(routes)/submit/route.ts` + `lib/google-sheets.ts` —
  dynamic-form submission: validates against a `pages`/`features` row's live
  `formConfig`, then appends a row to the connected sheet via the lib. The
  route reads another domain's data, but its whole reason for existing is
  "get this into Google Sheets", so it lives here, not as a `forms` domain.
- `r2/uploads/(routes)/presign/route.ts` + `lib/storage.ts` — R2 presigned
  upload URLs.
- `midtrans/(routes)/webhook/route.ts` + `lib/payment-status.ts` — payment
  gateway webhook (signature verification + status mapping); updates the
  `payments` domain's data but the endpoint itself is Midtrans-owned.

### 3. Components — `components/`

Flat shared UI building blocks used across multiple pages/templates
(`header.tsx`, `product-card.tsx`, `pager.tsx`, `query-provider.tsx`).
Component-local helpers stay next to the component; only broadly reused pieces
go here.

### 4. Containers — `containers/`

Server-component wrappers that own the data fetch → template selection flow
for a content type (`ProductTemplates.tsx`, `BlogTemplates.tsx`,
`PageTemplates.tsx`, `PromoTemplates.tsx`, plus `RootLayout.tsx`).
A container calls a domain's `server.ts`, looks up the template name from the
fetched entity, and renders the matching template from `templates/`.

### 5. lib — `lib/`

Flat reusable utilities with no domain coupling and **no DB access**:
`api-client.ts` (browser axios, `BASE_URL = "/api/customer"`), `query.ts`
(`useApiQuery` — the shared GET-hook wrapper), `query-keys.ts` (centralized
`queryKeys`), `cacheKeys.ts` (centralized cache tags), `types.ts`
(schema-inferred public types: `PublicProduct`, `PublicBlog`, `Customer`, ...),
`cache.ts` (ioredis + `withCache`), `customer-session.ts` (`getCustomerId`/
`setCustomerCookie` — the one place customer session cookies are read/written),
`env.ts`, `format.ts`, `http.ts` (shared `ok`/`handle`/`Paginated`),
`promo.ts`, `whatsapp.ts`, `seo.ts`.

Rules:
- No imports of `@/db`, `drizzle-orm`, or any `repositories/*`.
- A cross-domain helper that touches `@/db` is a domain (like `entity-refs`),
  not a `lib/` file, even if it's pure type re-exports living adjacent to real
  repositories — `lib/types.ts` is the one exception, since it's genuinely
  type-only (erased at compile time, no runtime DB access) despite importing
  table objects for `typeof table.$inferSelect`.
- Path-local helpers used by a single route live in that route's `lib/`
  folder, not here.

### 6. Templates — `templates/`

The render layer. Each template folder registers renderable React components
keyed by a template name (e.g. `PRODUCT_TEMPLATES["product-detail"]`).
Templates are pure presentation — they receive already-fetched data and never
call services or repositories. Containers pick which template to render.

The customer-facing module **consumes** templates; it does not define the set
of available template structures (that is the operational-dashboard's job).

## Data flow

```
Browser ──apiClient──▶ /api/customer/<domain> route ──▶ <domain>/repositories ──▶ DB
                                ▲
Client component ──use<Domain> hooks (client.ts)──┘  (React Query)

Server component ──<domain>/server.ts (cache() + withNextCache)──▶ <domain>/repositories ──▶ DB
```

- Browser requests go through `/api/customer/<domain>` routes (cookies sent
  automatically via `apiClient`, `withCredentials: true`).
- Server components import a domain's `server.ts` directly — no HTTP
  roundtrip, deduped via React `cache()` and tagged via Next.js Data Cache.
- Both paths bottom out in `<domain>/repositories/`, the only place that
  touches `@/db` (plus the sanctioned cross-domain repository imports noted
  in 2c).

## Conventions checklist

- [ ] `route.ts` files export only valid Next.js handlers (`GET`, `POST`, ...).
- [ ] No file outside a domain's `repositories/` imports `@/db` or `drizzle-orm`
      (except the documented sanctioned cross-domain repository imports).
- [ ] Pages/containers import data only from a domain's `server.ts`.
- [ ] A hook lives in the `client.ts` colocated with the `route.ts` it calls —
      never bundled across paths.
- [ ] Query keys come only from the centralized `lib/query-keys.ts`; cache
      tags only from `lib/cacheKeys.ts` — never redefined per domain.
- [ ] `lib/` contains no DB access and no repository imports (except the
      type-only `lib/types.ts` exception).
- [ ] All client-side API URLs use `/api/customer/<domain>/...` (no `client`/
      `server`/`v1` segments).
- [ ] Third-party platform integrations live under
      `api/customer/integration/<platform>/<service>/`, never as a domain.
- [ ] A new schema table that only references another table's `id` (no
      independent lifecycle) is a nested path/repository inside the owning
      domain, not a new top-level domain folder.
- [ ] Cookie mutation (`cookies().set`) happens only in `route.ts` or Server
      Actions.
- [ ] The `(routes)` route group is transparent — it does not affect URLs.
