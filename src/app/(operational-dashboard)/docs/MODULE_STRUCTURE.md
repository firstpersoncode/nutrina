# Operational-Dashboard Module

The admin back-office: CRUD for every domain (customers, orders, payments,
refunds, deliveries, fulfillments, receipts, blogs, pages, promos, products,
couriers, refund-requests, courier-signin-requests, payment-methods,
site-config), plus authentication and content/upload management.

This module follows the same standardized structure as the customer-facing
module, with two intentional differences documented at the end.

## Module layout

```
src/app/(operational-dashboard)/
├── (pages)/              Next.js route segments
│   └── admin/
│       ├── sign-in/      Auth flow (with co-located safe-redirect.ts)
│       ├── access-denied/
│       └── (dashboard)/  Route group: shared layout + all CRUD pages
│           ├── <section>/            Nav section: site | accounts | collection | orders
│           │   └── page.tsx          Section landing page
│           └── <section>/<domain>/
│               ├── page.tsx          List page (thin: auth + store provider)
│               ├── [id]/page.tsx     Detail page (thin: auth + client detail.tsx)
│               ├── [id]/detail.tsx   Client component (fetches via React Query)
│               └── components/       Domain-specific client components (managers, forms)
├── api/                  All HTTP + data access for this module
│   ├── (routes)/admin/  Next.js Route Handlers (URL group: transparent)
│   │   └── client/v1/<domain>/        All routes are client-side (browser-called)
│   │       ├── route.ts              Thin HTTP layer (list + create)
│   │       ├── [id]/route.ts         Thin HTTP layer (get + update + delete)
│   │       ├── [id]/<action>/route.ts  Action endpoints (cancel, publish, ...)
│   │       └── lib/                  Route-local helpers (schemas, isolated utils)
│   ├── repositories/     Pure DB access (drizzle). One file per domain.
│   │   ├── <domain>.ts
│   │   ├── <domain>-query/           List-query builders (co-located)
│   │   ├── delivery-rules/           Domain rules needing helpers (with lib/)
│   │   └── __tests__/
│   └── services/         Server/client service wrappers
│       ├── server.<domain>.ts         "server-only" re-exports of repo fns/types
│       ├── client.<domain>.ts         "use client" React Query hooks + types
│       ├── server.auth.ts             Admin session helpers (getCurrentAdmin, requireAdminPage)
│       └── server.site-config.ts      Site config service
├── components/           Flat shared UI (sidebar, data-table, form-builder, ...)
├── lib/                  Flat reusable utilities (no DB access)
├── stores/               Per-domain React Context list stores + list-store.tsx
└── templates/            Template *generators* (admin defines available templates)
```

## Layers and their rules

### 1. Pages — `(pages)/admin/`

Pages under `(dashboard)/` are **thin server components**: they perform the
auth guard (`requireAdminPage`) and render a client component. They do **not**
fetch domain data server-side — all data is fetched client-side via React Query
hooks. This avoids server-component data coupling and keeps the module
SEO-free (admin-only, not indexed).

- List pages: call `requireAdminPage`, render `<XStoreProvider>` wrapping a
  `<XManager />` client component. The store provider no longer requires
  `initialData` — React Query fetches the first page on mount.
- Detail pages (`[id]/page.tsx`): call `requireAdminPage`, extract `id` from
  params, render `<XDetail id={id} />` (a client component in `detail.tsx`
  that calls the `useX(id)` hook).
- Pages never import `@/db`, `drizzle-orm`, or `api/repositories/*`.
- The `(dashboard)` route group is transparent — it exists only to share a
  layout, it does not affect URLs.

### 2. API — `api/`

Split into three sublayers mirroring the customer-facing pattern:

#### 2a. Routes — `api/(routes)/admin/client/v1/<domain>/`

All routes are **client-side** (called by the browser via `apiClient`). There is
no `server/v1/` folder because admin pages do not use `serverGet` — they fetch
via React Query hooks which call these routes over HTTP.

The `(routes)` group is transparent. URLs are `/api/admin/client/v1/<domain>/...`.

- `route.ts` — thin HTTP layer: validate (zod via `lib/schema.ts`), call
  `requireAdmin(level)`, call repository functions, format the response with
  `ok` / `created` / `errorResponse` / `handle`.
- `lib/` — route-local helpers: zod validation schemas (`schema.ts`), isolated
  utilities used only by this route (e.g. `orders/link/lib/order-link.ts`,
  `uploads/lib/storage.ts`).

Rules:
- `route.ts` must **not** import `@/db`, `@/db/schema`, or `drizzle-orm`.
- `route.ts` must only export valid Next.js handlers (`GET`, `POST`, ...).
- No `handler.ts` files (see "Differences from customer-facing" below).
- Isolated helpers go in `<domain>/lib/`, not in top-level `lib/`.

#### 2b. Repositories — `api/repositories/`

Pure database access. One file per domain. Rules:
- Import `"server-only"`, `@/db`, `drizzle-orm`, and `@/db/schema` here — and
  **only** here in the data path.
- Export typed query functions and inferred row types
  (e.g. `OrderListRow`, `CustomerRow`, `BlogRow`).
- List-query builders live in co-located `<domain>-query/` folders
  (e.g. `customer-query/`, `order-query/`).
- Domain rules that need helpers (e.g. `delivery-rules/`) live here too,
  with their own `lib/` subfolder for isolated utilities.
- No HTTP concerns (no `NextResponse`, no zod, no cookies).

Only `route.ts` and `api/services/server.*.ts` may import from repositories.
Pages, components, stores, and client services must **not** import repositories
directly.

#### 2c. Services — `api/services/`

- `server.<domain>.ts` — `"server-only"`. Re-exports repository functions and
  types. Used by the dashboard layout (for site config) and auth helpers.
  Detail/list pages no longer call these for data — they use client hooks.
- `client.<domain>.ts` — `"use client"`. React Query hooks (`useOrders`,
  `useCreateBlog`, `useCancelPayment`, `useFulfillment`, `useReceipt`, ...)
  that call `apiClient` at `/api/admin/client/v1/<domain>`. Re-export any row
  types the UI needs.
- `server.auth.ts` — admin session helpers (`getCurrentAdmin`,
  `requireAdminPage`). Not a repository; wraps `lib/auth.ts` session reading.
- `server.site-config.ts` — site config service used by the dashboard layout.

### 3. Components — `components/`

Flat shared UI used across dashboard pages (`sidebar.tsx`, `data-table.tsx`,
`form-builder.tsx`, `image-uploader.tsx`, `modal.tsx`, `search-bar.tsx`,
`status-badge.tsx`, `query-provider.tsx`). Domain-specific components
(managers, forms, action buttons, `detail.tsx`) live in their page's
`components/` or `[id]/` folder, not here.

### 4. lib — `lib/`

Flat reusable utilities with no domain coupling and **no DB access**:
`api-client.ts` (browser axios), `auth.ts` (JWT session + `requireAdmin`),
`code.ts` (`genCode`), `env.ts`, `format.ts`, `http.ts` (`ok`/`handle`/
`Paginated`/`parseListParams`), `otp.ts` (pure `otpMessage`/`whatsappLink`
helpers — DB logic for OTP issuance lives in `repositories/otps.ts`).

Rules:
- No imports of `@/db`, `drizzle-orm`, or `api/repositories/*`.
- Helpers used by a single route live in that route's `lib/` folder, not here.

### 5. Stores — `stores/`

Per-domain React Context list stores, one folder per domain, each with a
`context.tsx` exporting a `<Domain>StoreProvider` and `use<Domain>Store`.
Built on the shared `createListStore` factory in `stores/list-store.tsx`. The
store provider accepts optional `initialData` (defaults to an empty paginated
result) since pages no longer fetch data server-side. Store type imports come
from `api/services/client.<domain>.ts`, never from repositories.

### 6. Templates — `templates/`

Template **generators** — the admin defines the set of available template
structures for each content type (`page-templates/`, `blog-templates/`,
`promo-templates/`, `product-templates/`). Each folder exposes a registry
(e.g. `TEMPLATES: Record<string, TemplateStructure>`) that the corresponding
admin form renders as a template picker. The customer-facing module then
**renders** templates selected here.

This is the key difference from customer-facing `templates/`: this module
produces template *definitions* (structure + fields), the customer-facing
module consumes them as renderable React components.

## Data flow

```
Browser ──apiClient──▶ /api/admin/client/v1/<domain> route ──▶ repositories ──▶ DB
                                ▲
Client component ──use<Domain> hooks──┘  (React Query)
```

- All data fetching is client-side via React Query hooks in
  `client.<domain>.ts`, which call `/api/admin/client/v1/<domain>` routes.
- Route handlers call repository functions in-process.
- The dashboard layout fetches site config server-side (in-process via
  `server.site-config.ts` → repository) for the sidebar chrome; this is the
  only server-side data access remaining.
- Both paths bottom out in `repositories/`, the only place that touches `@/db`.

## Differences from customer-facing

The operational-dashboard follows the standard structure with two intentional
deviations:

### 1. No `handler.ts` split, no `server/v1/` routes

Customer-facing splits each server route into `route.ts` (HTTP) + `handler.ts`
(pure logic) so server components can import the handler directly and share
React `cache()` dedupe without an HTTP roundtrip. It has both `server/v1/` and
`client/v1/` route folders.

Operational-dashboard has **no `handler.ts`** files and **no `server/v1/`**
routes — only `client/v1/`. Rationale: admin pages avoid server-component data
coupling entirely. Pages are thin (auth guard + client component); all data is
fetched client-side via React Query hooks. Route handlers call repository
functions directly. There is no need for a shared `HANDLER_*` import surface or
server-side HTTP routes.

### 2. Admin pages are not the template render layer

Customer-facing `templates/` holds renderable React components keyed by name;
its `containers/` pick the right template from fetched data.

Operational-dashboard `templates/` holds template **generators** (structure
definitions + field schemas). Admin forms let operators pick a template and
configure its fields; the chosen template name + content is stored on the
entity and later rendered by the customer-facing module. There is no
`containers/` folder here.

## Conventions checklist

- [ ] `route.ts` files export only valid Next.js handlers (`GET`, `POST`, ...).
- [ ] No `handler.ts` files, no `server/v1/` routes in this module.
- [ ] No file outside `api/repositories/` imports `@/db` or `drizzle-orm`.
- [ ] Pages do not fetch domain data server-side — they render client components.
- [ ] Client UI imports hooks/types only from `api/services/client.<domain>.ts`.
- [ ] Stores import types only from `api/services/client.<domain>.ts`.
- [ ] `lib/` contains no DB access and no repository imports.
- [ ] Route-local helpers (zod schemas, isolated utilities) live in the route's
      `lib/` folder, not in top-level `lib/`.
- [ ] All client-side API URLs use `/api/admin/client/v1/<domain>/...`.
- [ ] Cookie mutation (`cookies().set`) happens only in `route.ts` or Server
      Actions.
- [ ] Admin route guards use `requireAdmin(level)` (API) or
      `requireAdminPage(level, path)` (pages) from `server.auth.ts`.
- [ ] The `(routes)` and `(dashboard)` route groups are transparent — they
      do not affect URLs.
