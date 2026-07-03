# Nutrina — Build Progress

Status snapshot of the platform build. Updated: 2026-07-03.

> **All three modules are built.** `yarn build` passes (43 routes), `yarn test`
> green (35 tests), `yarn typecheck` clean. Schema migrated + seeded on local
> Postgres. See per-section detail below.

Legend: ✅ done · 🟡 partial · ⬜ not started

---

## 1. Foundation ✅

| Area | Detail | Status |
| --- | --- | --- |
| Project scaffold | Next.js 15 (App Router) + TS + React 19, yarn | ✅ |
| Styling | Tailwind CSS, brand theme | ✅ |
| Tooling | ESLint (v8), vitest, tsconfig paths (`@/*`) | ✅ |
| Docker | Multi-stage `Dockerfile`, `docker-compose.yml` (app + Postgres), `.dockerignore` | ✅ |
| Env | `.env.example` with all integration keys | ✅ |

### Verification
- `yarn typecheck` — clean
- `yarn test` — 14 tests pass
- `yarn build` — production build passes (routes, middleware, RSC boundaries)

---

## 2. Database ✅

Drizzle ORM, **`pg` (node-postgres) driver** — works with local Postgres and
managed providers (Neon/RDS). SSL auto-stripped for `localhost`.

- Schema: `src/db/schema.ts` — **13 tables** from `docs/SCHEMA.md`:
  `admins`, `couriers`, `customers`, `addresses`, `products`, `promos`,
  `blogs`, `orders`, `order_items`, `deliveries`, `payments`, `refunds`,
  `otps`, `site_config`.
- Enums for all status columns; relations defined; indexes on FKs + hot filters.
- Migration `drizzle/0000_*` generated **and applied to local DB**.
- Seed (`src/db/seed.ts`): admin `admin` / `admin123` (level 9) + sample
  customers & products. **Run against local DB.**

---

## 3. Shared foundation (`src/lib`) ✅

| Lib | Purpose |
| --- | --- |
| `auth` | bcrypt password hash/verify, jose JWT session (httpOnly cookie), `requireAdmin(level)` / `requireCourier()` guards |
| `storage` | Cloudflare R2 / S3 (AWS SDK v3): presigned upload/download, public URL, delete |
| `whatsapp` | Meta WhatsApp Cloud API text + OTP message |
| `otp` | Issue (hash + persist + send) / verify OTP for courier sign-in & refund |
| `payment` | Midtrans Snap create + notification signature verify + status mapping |
| `http` | Route helpers: `handle()` error wrapper, pagination, list-param parsing |
| `api/api-client` | Axios browser client with request/response interceptors |
| `env` | Centralized typed env access (server vs public) |

Tests: `payment`, `http` covered. Auth/OTP/storage exercised via routes.

---

## 4. Routing & access control ✅

Route groups collide at `/`, so **path-namespaced**:

| Module | URL prefix | API prefix |
| --- | --- | --- |
| Customer facing | `/` | `/api/*` |
| Operational (admin) | `/admin/*` | `/api/admin/*` |
| Delivery (courier) | `/courier/*` | `/api/courier/*` |

- `src/middleware.ts` — gates `/admin/*` (admin role) + `/courier/*` (courier
  role), redirects unauthenticated with `?redirect=` return path.
- Per-page access-level checks in server components (`requireAdminPage`) and
  routes (`requireAdmin(level)`). Delete gated at level > 8.

---

## 5. Operational dashboard — reference module 🟡

Proves the full data-flow pattern end-to-end. **Runtime verified against local DB.**

### Done ✅
- **Auth**: sign-in page + form, sign-out, `GET/POST/DELETE /api/admin/auth`,
  `services/server.ts` (`getCurrentAdmin`, `requireAdminPage`) + `client.ts`
  (`useCurrentAdmin`, `useSignIn`, `useSignOut`).
- **Dashboard shell**: sidebar with all 9 nav items, filtered by access level;
  `access-denied` page; main dashboard home.
- **Customer management** (full CRUD, the pattern reference):
  - `api/admin/customers/route.ts` (list w/ search+sort+pagination, create)
  - `api/admin/customers/[id]/route.ts` (detail, update, delete)
  - `lib/customer-query` (whitelisted sort, search builder) + unit tests
  - `services/server.ts` (SSR list/detail) + `services/client.ts` (RQ hooks)
  - `stores/customers/context.tsx` (global state store)
  - Page (server component) → store → `customer-manager` client component
    (table, sort headers, search, pagination, create form, delete).

### Data flow proven
`route.ts → services/server.ts (SSR) → server component → stores/context.tsx → services/client.ts (React Query hooks)`

### Admin resources ✅
All replicate the customer-management pattern (route + services + store + page):

- ✅ **Courier management** (lvl 1; delete lvl > 8) — search by name/phone
- ✅ **Product management** (lvl 0; delete lvl > 8, blocks if in active orders) —
  image upload (R2), rich content, related products, filter by label/status
- ✅ **Promo management** (lvl 0; delete lvl > 8, blocks if applied to active
  orders) — code, dates, applicable products/order window, quantity, discount
- ✅ **Order management** (lvl 2) — list/filter/sort, detail aggregate, cancel
- ✅ **Delivery management** (lvl 2) — default closest-time sort; create
  (once/day rule, order not cancelled); prepare; cancel; finish (only if
  `delivered_at` set)
- ✅ **Payment management** (lvl 3) — list, finish invoice (only if paid)
- ✅ **Refund management** (lvl 3) — list, cancel, finish
- ✅ **Content management** (lvl 0) — featured products/promos/hero/section
  config (`site_config`); blog CRUD + publish/unpublish; featured blog list

Shared primitives: `lib/list-store` (createListStore factory),
`components/data-table`, `components/status-badge`, `components/image-uploader`
(+ `/api/admin/uploads`), `lib/format`, `lib/query` helpers.

---

## 6. Customer-facing module ✅

Public site (force-dynamic); shared header nav + footer on every page.

- ✅ Landing (hero banner, about, product/promo sections — all config-driven)
- ✅ Header nav (products & promo dropdowns from config, search box)
- ✅ Promo list (tab filters, pagination) + promo detail (apply → products)
- ✅ Products list (sidebar chip filters, multi-select, pagination) + detail
  (pricing, promos, related, in-app order + WhatsApp order CTA)
- ✅ Customer info form (name, email, phone, address + lat/long) → cookie ident
- ✅ Order page (duration dropdown, delivery time, auto-apply single promo)
- ✅ Invoice page (payment status/details, Midtrans redirect + webhook,
  **refund request via WhatsApp OTP** flow)
- ✅ Blog (featured, published list, detail, submit for review if identified)

---

## 7. Delivery dashboard (courier) ✅

- ✅ **OTP sign-in**: enter phone → request OTP (WhatsApp) → submit OTP
- ✅ Profile (view; edit name only; phone locked)
- ✅ Delivery screen: top-5 prepared incoming sorted by closest delivery time;
  pick (sets `picked_at`, one active at a time); active delivery pinned and
  incoming hidden until finished; **iOS slide-to-deliver** control (sets
  `delivered_at`), then awaits admin finish

---

## Known notes / follow-ups

- **DB driver**: local Postgres has no SSL; `src/db/index.ts` and
  `drizzle.config.ts` strip `sslmode` for localhost. Managed URLs keep SSL.
- **Node 20.17**: below eslint 9's floor → install with
  `yarn install --ignore-engines`; eslint pinned to ^8.
- **`db:push`** is interactive (prompts on confirm) — use `db:migrate` in
  non-interactive/CI contexts.
- **Integrations** (WhatsApp, Midtrans, R2) need real credentials in `.env`;
  they throw at call time, not at boot.
- **Order total / promo calc** and **payment/refund lifecycle transitions**
  will need shared domain services once orders/payments modules land.

---

## Quick start

```bash
yarn install --ignore-engines
cp .env.example .env          # set DATABASE_URL + secrets
yarn db:migrate               # apply schema
yarn db:seed                  # admin / admin123
yarn dev                      # http://localhost:3000/admin/sign-in
```
