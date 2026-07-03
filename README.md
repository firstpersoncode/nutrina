# Nutrina

Healthy-meal ordering & delivery platform. Three modules in one Next.js app:

| Module | URL prefix | Auth |
| --- | --- | --- |
| Customer facing | `/` | public (WhatsApp OTP for refunds/blogs) |
| Operational dashboard (admin) | `/admin` | username + password, access levels 0–9 |
| Delivery dashboard (courier) | `/courier` | WhatsApp OTP |

## Stack

- Next.js 15 (App Router, TypeScript) + React 19
- React Query (server state) + React Context (global store)
- PostgreSQL via Drizzle ORM (`pg` driver — local or Neon/RDS)
- Object storage: Cloudflare R2 / any S3-compatible (AWS SDK v3)
- WhatsApp Cloud API (OTP), Midtrans (payments)
- Docker

## Project layout

Each module lives under a route group in `src/app`:

```
src/app/(operational-dashboard)/
  (pages)/admin/...        # routes + UI (server + client components)
  api/admin/...            # route.ts + services/{server,client}.ts + lib
  components/              # module-shared components
  stores/                 # React Context stores
```

Data flow per module (see `docs/PROJECT.md`):
`API route → server.ts (SSR) → Server Component → Context store → client.ts (React Query hooks)`

Shared foundation in `src/lib`: `auth`, `storage`, `whatsapp`, `otp`, `payment`, `http`, `api`, `env`; DB in `src/db`.

## Getting started

```bash
yarn install --ignore-engines        # Node < 20.19 needs --ignore-engines
cp .env.example .env                 # fill in DATABASE_URL + secrets
yarn db:generate && yarn db:migrate  # create tables
yarn db:seed                         # first admin: admin / admin123
yarn dev
```

Open http://localhost:3000/admin/sign-in — sign in as `admin` / `admin123`.

## Notes

- **Database driver**: uses `drizzle-orm/node-postgres` (`pg` pool) — works
  with local Postgres and any managed provider (Neon/RDS) over TCP. SSL is
  auto-enabled when the connection string looks managed
  (`sslmode=require`, `neon.tech`, `amazonaws.com`). `docker-compose.yml`
  ships a local Postgres.
- **External SDKs** (WhatsApp, Midtrans, R2) read credentials from env and are
  invoked only on server code paths. Missing creds throw at call time, not boot.

## Scripts

`dev` · `build` · `start` · `lint` · `typecheck` · `test` · `db:generate` · `db:migrate` · `db:push` · `db:studio` · `db:seed`
