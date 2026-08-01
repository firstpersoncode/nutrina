# Delivery-Dashboard Module

The courier-facing PWA: OTP sign-in, active/incoming delivery screen, pick/deliver
actions, live location reporting, and profile. Follows the same domain-per-folder
structure as the operational-dashboard and customer-facing modules (see those
modules' `docs/MODULE_STRUCTURE.md` for the full rationale) — **a domain equals a
schema table** (`src/db/schema.ts`), and a table with no independent lifecycle
(only references another table's `id`) is a nested path inside the owning domain,
not its own top-level folder.

## Module layout

```
src/app/(delivery-dashboard)/
├── (pages)/              Next.js route segments
│   └── courier/
│       ├── sign-in/
│       └── (dashboard)/  Route group: shared layout + delivery/location/profile pages
├── api/
│   └── courier/
│       ├── couriers/                 Domain: `couriers` table (+ nested
│       │   │                         `courier_coordinates`, `otps`, `courier_signin_requests`
│       │   │                         — all single-domain-use here, so nested rather
│       │   │                         than separate top-level domains)
│       │   ├── (routes)/
│       │   │   ├── auth/route.ts + client.ts            Session (GET current, DELETE sign out)
│       │   │   ├── auth/request/route.ts + client.ts     OTP request
│       │   │   ├── auth/verify/route.ts + client.ts      OTP verify, signs session
│       │   │   ├── profile/route.ts + client.ts          GET/PATCH courier name
│       │   │   └── location/route.ts + client.ts         POST record lat/lng
│       │   └── repositories/
│       │       ├── couriers.ts       find/update courier + record location
│       │       └── otps.ts           OTP issuance + verification (single-domain use)
│       ├── deliveries/                Domain: `deliveries` table
│       │   ├── (routes)/route.ts + client.ts             Active + incoming deliveries
│       │   ├── (routes)/[id]/pick/route.ts + client.ts
│       │   ├── (routes)/[id]/deliver/route.ts + client.ts
│       │   └── repositories/deliveries.ts
│       └── site-config/               Domain: `site_config` table (shared branding,
│           ├── (routes)/route.ts + client.ts             same table as the other 2 modules)
│           └── repositories/site-config.ts
├── components/           Flat shared UI (sidebar, location-gate, ...)
├── lib/                  Flat reusable utilities (no DB access): api-client.ts,
│                         auth.ts (JWT session + `requireCourier`), env.ts, geo.ts,
│                         http.ts, safe-redirect.ts
└── styles/               Global CSS
```

URL scheme: `/api/courier/<domain>/...` — no `client`/`v1` segments (this module
only ever had one audience, the courier's own browser, so those were dropped
entirely, same as the admin module). Note the accepted stutter for the couriers
domain: `/api/courier/couriers/auth`, `/api/courier/couriers/profile`, etc. —
`courier` is the module's audience prefix, `couriers` is the schema-table domain
underneath it; this mirrors the operational-dashboard's `/api/admin/admins/...`.

## Layers and their rules

### 1. Pages — `(pages)/courier/`

Thin server components: auth guard (`useRequireCourierPage`, from
`couriers/(routes)/auth/client.ts`) + render a client component. All data
fetching is client-side via React Query hooks — no server-side data fetching
in this module (matches operational-dashboard, not customer-facing).

### 2. API — `api/courier/`

- `route.ts` — thin HTTP layer: `requireCourier()` (from `lib/auth.ts`), call
  repository functions, format the response.
- `client.ts` — `"use client"` React Query hook(s) for that exact path only,
  colocated with the `route.ts` they call. A shared query-key factory (if a
  domain has one) stays in the root `client.ts`; nested split files import it
  via relative path.
- `repositories/` — pure DB access. `couriers.ts` merges what used to be three
  separate files (`auth.ts`, `profile.ts`, `location.ts`) since they all read/
  write the same `couriers` table (or its child `courier_coordinates` table)
  — no independent lifecycle to justify separate domains.
- No `server.ts` files anywhere in this module (no server-side data fetching).

### 3. lib — `lib/`

Flat reusable utilities with no domain coupling and no DB access:
`api-client.ts` (browser axios, `BASE_URL = "/api/courier"`), `auth.ts` (JWT
session + `requireCourier`), `env.ts`, `geo.ts`, `http.ts`, `safe-redirect.ts`.

## Conventions checklist

- [ ] `route.ts` files export only valid Next.js handlers.
- [ ] No file outside a domain's `repositories/` imports `@/db` or `drizzle-orm`.
- [ ] A hook lives in the `client.ts` colocated with the `route.ts` it calls.
- [ ] A schema table used only by one domain in this module stays nested in
      that domain's `repositories/`, even if a sibling module (e.g. admin) made
      the equivalent table its own domain because it's used cross-domain there.
- [ ] All client-side API URLs use `/api/courier/<domain>/...`.
- [ ] Admin route guards use `requireCourier()` from `lib/auth.ts` (API) or
      `useRequireCourierPage` from `couriers/(routes)/auth/client.ts` (pages).
