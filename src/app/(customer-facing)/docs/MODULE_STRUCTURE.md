# Customer-Facing Module

The public storefront of the application: product browsing, blog, promo pages,
checkout, order tracking, and customer authentication. This module is the source
of truth for the standard module structure used across the app.

## Module layout

```
src/app/(customer-facing)/
├── (pages)/          Next.js route segments that render server components
│   ├── [...slug]/    Dynamic CMS page rendering
│   ├── blog/[slug]/
│   ├── products/[id]/
│   └── promo/[id]/
├── api/              All HTTP + data access for this module
│   ├── (routes)/     Next.js Route Handlers (URL group: transparent)
│   │   └── customer/
│   │       ├── server/v1/<domain>/   Server-side endpoints
│   │       │   ├── [param]/route.ts  Thin HTTP layer
│   │       │   ├── [param]/handler.ts Pure logic (importable by server components)
│   │       │   └── lib/              Route-local helpers + tests
│   │       └── client/v1/<domain>/   Client-facing endpoints (browser → API)
│   ├── repositories/ Pure DB access (drizzle). One file per domain.
│   └── services/     Server/client service wrappers (named: server.<x>.ts, client.<x>.ts)
├── components/       Flat shared UI (header, footer, cards, pager, providers)
├── containers/       Server-component wrappers: data fetch → template selection
├── lib/              Flat reusable utilities (no DB access, no repositories)
├── styles/           Global CSS
└── templates/        Renderable React templates keyed by name (the render layer)
```

## Layers and their rules

### 1. Pages — `(pages)/`

Next.js route segments rendered as server components. A page is intentionally
thin: it delegates to a **container** (see below) which performs the data
fetch and picks the right template. Pages should never import repositories
or `@/db` directly — they go through `api/services/server.*.ts`.

Because pages use `serverGet` (same-origin HTTP fetch to the server API), they
must be declared `export const dynamic = "force-dynamic"`. There is no running
server during `next build`, so a `force-static` page that calls `serverGet`
will fail the build.

### 2. API — `api/`

Split into three sublayers, each with a strict responsibility:

#### 2a. Routes — `api/(routes)/customer/{server,client}/v1/<domain>/`

The `(routes)` group is a transparent Next.js route group — it does not affect
URLs. URLs are `/api/customer/server/v1/...` and `/api/customer/client/v1/...`.

- **`server/`** endpoints are called from server components via `serverGet`.
  - `route.ts` — thin HTTP layer: validate (zod), call `handler.ts`, format
    the response with `ok` / `errorResponse` / `handle`.
  - `handler.ts` — pure logic, exported as `HANDLER_GET` / `HANDLER_POST`
    wrapped in React `cache()`. This split exists so server components can
    import the handler directly and share the per-request dedupe, without
    going through an HTTP roundtrip.
  - `lib/` — route-local helpers and tests (e.g. `payment-status.ts`,
    `order-pricing.ts`). Anything used only by one route lives here, not in
    the top-level `lib/`.

- **`client/`** endpoints are called from the browser via `apiClient`.
  These do not get a `handler.ts` (no server component imports them).

#### 2b. Repositories — `api/repositories/`

Pure database access. One file per domain (`orders.ts`, `customers.ts`, ...).
Rules:
- Import `"server-only"`, `@/db`, `drizzle-orm`, and `@/db/schema` here — and
  **only** here in the data path.
- Export typed query functions and inferred row types
  (e.g. `OrderAggregate`, `CustomerRow`).
- No HTTP concerns (no `NextResponse`, no zod, no cookies).

Only `route.ts`, `handler.ts`, and `api/services/server.*.ts` may import from
repositories. Pages, containers, components, and client services must **not**
import repositories directly.

#### 2c. Services — `api/services/`

Named files following the `server.<domain>.ts` / `client.<domain>.ts`
convention:
- `server.<domain>.ts` — `"server-only"`. Re-exports repository functions and
  types so server components / pages have a single import surface. This is the
  only allowed import path for pages and containers.
- `client.<domain>.ts` — `"use client"`. React Query hooks (`useOrders`,
  `useCreateOrder`, ...) that call `apiClient`. Own the query keys and the
  `apiClient` calls; re-export any row types the UI needs.

### 3. Components — `components/`

Flat shared UI building blocks used across multiple pages/templates
(`header.tsx`, `product-card.tsx`, `pager.tsx`, `query-provider.tsx`).
Component-local helpers stay next to the component; only broadly reused pieces
go here.

### 4. Containers — `containers/`

Server-component wrappers that own the data fetch → template selection flow
for a content type (`ProductTemplates.tsx`, `BlogTemplates.tsx`,
`PageTemplates.tsx`, `PromoTemplates.tsx`, plus `RootLayout.tsx`).
A container calls a `server.*.ts` service, looks up the template name from the
fetched entity, and renders the matching template from `templates/`.

### 5. lib — `lib/`

Flat reusable utilities with no domain coupling and **no DB access**:
`api-client.ts` (browser axios), `api-server.ts` (`serverGet` wrapper),
`cache.ts` (ioredis + `withCache`), `customer-session.ts`, `env.ts`,
`format.ts`, `http.ts` (shared `ok`/`handle`/`Paginated`), `order-pricing.ts`,
`promo.ts`, `whatsapp.ts`.

Rules:
- No imports of `@/db`, `drizzle-orm`, or `api/repositories/*`.
- Helpers used by a single route live in that route's `lib/` folder, not here.

### 6. Templates — `templates/`

The render layer. Each template folder registers renderable React components
keyed by a template name (e.g. `PRODUCT_TEMPLATES["product-detail"]`).
Templates are pure presentation — they receive already-fetched data and never
call services or repositories. Containers pick which template to render.

The customer-facing module **consumes** templates; it does not define the set
of available template structures (that is the operational-dashboard's job).

## Data flow

```
Browser ──apiClient──▶ client/v1 route ──▶ repositories ──▶ DB
                                            ▲
Server component ──server.* service──▶ handler.ts ──▶ repositories ──▶ DB
        │                                 │
        └── (same request, deduped) ───────┘  via React cache()
```

- Browser requests go through `client/v1` routes (cookies sent automatically).
- Server components import `server.*.ts` services, which call `handler.ts`
  (in-process, deduped via `cache()`). The HTTP `server/v1` routes exist for
  the same-origin `serverGet` fallback path.
- Both paths bottom out in `repositories/`, the only place that touches `@/db`.

## Conventions checklist

- [ ] `route.ts` files export only valid Next.js handlers (`GET`, `POST`, ...).
- [ ] `HANDLER_*` functions live in a separate `handler.ts`, never in `route.ts`.
- [ ] No file outside `api/repositories/` imports `@/db` or `drizzle-orm`.
- [ ] Pages/containers import data only from `api/services/server.*.ts`.
- [ ] Client UI imports hooks/types only from `api/services/client.*.ts`.
- [ ] `lib/` contains no DB access and no repository imports.
- [ ] Pages using `serverGet` are `force-dynamic`.
- [ ] Redis failures degrade gracefully (cache layer falls back to DB).
- [ ] Cookie mutation (`cookies().set`) happens only in `route.ts` or Server
      Actions — never in `handler.ts` invoked by server components.
