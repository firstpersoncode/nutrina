# Operational-Dashboard Module

The admin back-office: CRUD for every domain (admins, customers, orders,
payments, refunds, deliveries, fulfillments, receipts, blogs, pages, promos,
products, couriers, payment-methods, site-config, admin-config, otps), plus
Google Sheets and R2 platform integrations.

**A domain equals a schema table** (`src/db/schema.ts`), not a URL grouping or
an HTTP audience. `refund_requests` and `courier_signin_requests` are not
their own domains — they're nested paths inside the `refunds` and `couriers`
domains they conceptually belong to. Platform integrations (Google, R2) that
aren't backed by any schema table are organized separately, by
platform/service, under `api/admin/integration/`.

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
├── api/                  All HTTP + data access for this module, organized by domain
│   └── admin/
│       ├── <domain>/                 One folder per schema-table domain (blogs, orders,
│       │   │                         deliveries, admins, couriers, refunds, ...)
│       │   ├── (routes)/             Next.js Route Handlers (URL group: transparent)
│       │   │   ├── route.ts          Thin HTTP layer (list + create)
│       │   │   ├── client.ts         "use client" hooks for THIS path only (root)
│       │   │   ├── [id]/
│       │   │   │   ├── route.ts      Thin HTTP layer (get + update + delete)
│       │   │   │   ├── client.ts     "use client" hooks for the [id] path only
│       │   │   │   └── <action>/
│       │   │   │       ├── route.ts  Action endpoint (cancel, publish, ...)
│       │   │   │       └── client.ts "use client" hook(s) for this action only
│       │   │   └── <nested-table>/   A schema table that's part of this domain's group
│       │   │       ├── route.ts, client.ts, [id]/...   but not its own top-level domain
│       │   │                         (e.g. couriers/(routes)/signin-requests/ for
│       │   │                         `courier_signin_requests`; refunds/(routes)/requests/
│       │   │                         for `customer_refund_requests`)
│       │   ├── lib/                  Domain-local helpers (zod schemas, isolated utils)
│       │   └── repositories/         Pure DB access (drizzle) for this domain
│       │       ├── <domain>.ts
│       │       ├── <domain>-query/   List-query builders (co-located)
│       │       ├── <nested-table>.ts Repository for a nested-table path above
│       │       │                     (e.g. couriers/repositories/courier-signin-requests.ts)
│       │       └── __tests__/
│       ├── otps/                     A domain like any other — no (routes)/ because
│       │   └── repositories/otps.ts  it has no directly HTTP-exposed endpoint, only
│       │                             a repository consumed in-process by the
│       │                             refunds and couriers nested-request repos.
│       └── integration/              NOT schema domains — third-party platform
│           │                         integrations, organized by platform/service.
│           ├── google/
│           │   └── google-sheets/(routes)/, lib/google-sheets.ts
│           └── r2/
│               └── uploads/(routes)/, lib/storage.ts
├── components/           Flat shared UI (sidebar, data-table, form-builder, ...)
├── lib/                  Flat reusable utilities (no DB access), including query.ts
│                         (generic pagination/sort/filter query builder used by
│                         most domains' repositories — cross-domain but not itself
│                         DB access, so it lives here rather than in any one
│                         domain's repositories/)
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
- Pages never import `@/db`, `drizzle-orm`, or any domain's `repositories/*`.
- The `(dashboard)` route group is transparent — it exists only to share a
  layout, it does not affect URLs.

### 2. API — `api/`

Organized **by domain** rather than by layer: everything for `blogs` (routes,
hooks, schemas, repository) lives under `api/admin/blogs/`, so a developer
touching one domain never has to jump across three unrelated top-level
folders. Each domain folder has the same three sublayers as before, just
co-located.

A domain is a schema table (or a small group of tightly-coupled tables), not
a URL grouping. Before creating a new top-level domain folder, check
`src/db/schema.ts`: if the table references another table's `id` as its
primary relationship and has no independent CRUD lifecycle of its own (e.g.
`courier_signin_requests` → `couriers`, `customer_refund_requests` → `orders`
via the refund flow), it's a **nested path** inside that owning domain, not a
new domain.

#### 2a. Routes — `api/admin/<domain>/(routes)/`

All routes are **client-side** (called by the browser via `apiClient`). There is
no domain-root `server.ts` here because admin pages don't fetch data server-side
at all — they fetch via React Query hooks which call these routes over HTTP.

The `(routes)` group is transparent. URLs are `/api/admin/<domain>/...`
(no `client`/`v1` segments — the domain folder itself is the routing prefix).

- `route.ts` — thin HTTP layer: validate (zod via `../lib/schema.ts`), call
  `requireAdmin(level)`, call repository functions, format the response with
  `ok` / `created` / `errorResponse` / `handle`.
- `client.ts` — `"use client"` React Query hook(s) for **that exact path only**,
  colocated with the `route.ts` they call. Root `client.ts` has the list/create
  hooks (`useOrders`, `useCreateBlog`); `[id]/client.ts` has the get/update/delete
  hooks (`useUpdateBlog`, `useDeleteBlog`); `[id]/<action>/client.ts` has that one
  action's hook (`usePublishBlog`, `useCancelPayment`). A query-key factory
  (`blogKeys`, `orderKeys`, ...) is the one exception — it stays in the root
  `client.ts` and nested files import it via relative path (`"../client"`,
  `"../../client"`) since every mutation across the domain invalidates against
  the same keys.
- `[id]/route.ts`, `[id]/<action>/route.ts` — nested HTTP handlers, each with
  its own sibling `client.ts`.
- Path-local helpers that only make sense for one nested path (e.g.
  `orders/(routes)/link/lib/order-link.ts`, `customers/(routes)/lead/lib/customer-link.ts`)
  stay colocated with that path, not in the domain-root `lib/`.

Rules:
- `route.ts` must **not** import `@/db`, `@/db/schema`, or `drizzle-orm`.
- `route.ts` must only export valid Next.js handlers (`GET`, `POST`, ...).
- No `server.ts` files (see "Differences from customer-facing" below).
- A hook belongs in the `client.ts` next to the `route.ts` it calls — never
  bundle hooks for multiple paths into one file.

#### 2b. Domain lib — `api/admin/<domain>/lib/`

Domain-root helpers shared across that domain's routes: zod validation
schemas (`schema.ts`), isolated utilities (`storage.ts` for uploads). Not
reachable from other domains — a helper genuinely needed by 2+ domains
belongs in the module-root `lib/` (see below), not here.

#### 2c. Repositories — `api/admin/<domain>/repositories/`

Pure database access for that domain. Rules:
- Import `"server-only"`, `@/db`, `drizzle-orm`, and `@/db/schema` here — and
  **only** here in the data path.
- Export typed query functions and inferred row types
  (e.g. `OrderListRow`, `CustomerRow`, `BlogRow`).
- List-query builders live in co-located `<domain>-query/` folders
  (e.g. `customers/repositories/customer-query/`, `orders/repositories/order-query/`).
- Domain rules that need helpers (e.g. `deliveries/repositories/delivery-rules/`)
  live here too, with their own `lib/` subfolder for isolated utilities.
- No HTTP concerns (no `NextResponse`, no zod, no cookies).

Only `route.ts` files may import from a domain's repositories, and normally
only that domain's own `route.ts` — the one exception is `otps/repositories/otps.ts`
(see below), which is genuinely cross-domain data access and is imported
directly by the `refunds/repositories/refund-requests.ts` and
`couriers/repositories/courier-signin-requests.ts` repositories.
Pages, components, and stores must **not** import any repository directly.

#### 2d. The `otps` domain — `api/admin/otps/repositories/otps.ts`

OTP issuance is data access (drizzle, `@/db`), so it's a domain's repository
like any other — it just has no `(routes)/` folder because it isn't directly
HTTP-exposed. Both the `refunds` requests flow (`refunds/(routes)/requests/`)
and the `couriers` sign-in-requests flow (`couriers/(routes)/signin-requests/`)
issue OTPs as part of their own approve-flow, so their repositories import
`otps/repositories/otps` directly. If a third flow ever needs OTP issuance,
this is still the one place it lives — don't fork a second copy.

#### 2e. Module-root `lib/query.ts`

`query.ts` (`ilikeAny`, `orderClause`, `pickSort`) is a generic pagination/sort
query-string builder — pure string/SQL-fragment logic, not data access. It's
used by most domains' `<domain>-query/` list builders, so it lives in the
module-root `lib/` (see section 4) alongside the other framework-agnostic
utilities, not inside any one domain's `repositories/`.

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
`Paginated`/`parseListParams`), `query.ts` (generic pagination/sort query
builder — `ilikeAny`/`orderClause`/`pickSort` — used across most domains'
`<domain>-query/` builders), `otp.ts` (pure `otpMessage`/`whatsappLink`
helpers — DB logic for OTP issuance lives in `api/admin/otps/repositories/otps.ts`).

Rules:
- No imports of `@/db`, `drizzle-orm`, or any `repositories/*`.
- Helpers used by a single route live in that route's `lib/` folder, not here.
- A helper only belongs here if it has no DB access — otherwise it's a
  domain (see `otps`, 2d above) even if used by 2+ other domains.

### 5. Stores — `stores/`

Per-domain React Context list stores, one folder per domain, each with a
`context.tsx` exporting a `<Domain>StoreProvider` and `use<Domain>Store`.
Built on the shared `createListStore` factory in `stores/list-store.tsx`. The
store provider accepts optional `initialData` (defaults to an empty paginated
result) since pages no longer fetch data server-side. Store type imports come
from `api/admin/<domain>/(routes)/client.ts`, never from repositories.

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
Browser ──apiClient──▶ /api/admin/<domain> route ──▶ <domain>/repositories ──▶ DB
                                ▲
Client component ──use<Domain> hooks──┘  (React Query)
```

- All data fetching is client-side via React Query hooks, each in the `client.ts`
  colocated with the route.ts path it calls under `<domain>/(routes)/`.
- Route handlers call that domain's repository functions in-process.
- Both paths bottom out in `<domain>/repositories/` — including `otps/repositories/`
  for the one cross-domain repository — the only places that touch `@/db`.

## Differences from customer-facing

The operational-dashboard follows the standard structure with two intentional
deviations:

### 1. No domain-root `server.ts`, no server-component data fetching

Customer-facing gives each domain a `server.ts` (React `cache()` +
`withNextCache`-wrapped repository calls) so Server Components can fetch data
in-process without an HTTP roundtrip — pages there are real data-fetching
server components.

Operational-dashboard has **no `server.ts`** files in any domain. Rationale:
admin pages avoid server-component data coupling entirely. Pages are thin
(auth guard + client component); all data is fetched client-side via React
Query hooks calling the domain's `(routes)/client.ts`. Route handlers call
repository functions directly. There is no need for a server-side direct-access
layer here.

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
- [ ] No `server.ts` files in this module — all data fetching is client-side.
- [ ] No file outside a domain's `repositories/` imports `@/db` or `drizzle-orm`.
- [ ] Pages do not fetch domain data server-side — they render client components.
- [ ] A hook lives in the `client.ts` colocated with the `route.ts` it calls —
      never in a different path's `client.ts` (query-key factories are the only
      thing allowed to live at domain-root and be imported by nested paths).
- [ ] Stores import types only from the domain's root `api/admin/<domain>/(routes)/client.ts`.
- [ ] A domain's `repositories/` are only imported by that same domain's `route.ts`
      files (the one sanctioned exception: `otps/repositories/otps.ts`, imported by
      `refunds/repositories/refund-requests.ts` and
      `couriers/repositories/courier-signin-requests.ts`) — never from
      pages/components/stores.
- [ ] `lib/` (domain-root or module-root) contains no DB access — a cross-domain
      helper that touches `@/db` is a domain (like `otps`), not a `lib/` file.
- [ ] A new schema table that only references another table's `id` (no
      independent CRUD lifecycle) is a nested path inside the owning domain,
      not a new top-level domain folder.
- [ ] Path-local helpers (zod schemas, isolated utilities) live next to the
      path that uses them, not in a shared top-level `lib/`.
- [ ] All client-side API URLs use `/api/admin/<domain>/...`.
- [ ] Third-party platform integrations (no schema table) live under
      `api/admin/integration/<platform>/<service>/`, never as a top-level domain.
- [ ] Cookie mutation (`cookies().set`) happens only in `route.ts` or Server
      Actions.
- [ ] Admin route guards use `requireAdmin(level)` from `lib/auth.ts` (API) or
      `useRequireAdminPage` from `admin/admins/(routes)/client.ts` (pages).
- [ ] The `(routes)` and `(dashboard)` route groups are transparent — they
      do not affect URLs.
