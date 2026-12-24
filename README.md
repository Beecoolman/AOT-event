# aot-event

Campaign site for **A WONDERFUL JOURNEY DRIVEN by Suvarnabhumi Airport** (AOT Suvarnabhumi co-marketing).

## Stack

- Next.js (App Router)
- React
- Tailwind CSS
- Prisma ORM **6.19.x** + PostgreSQL (see ADR-0017)
- Receipt images on a Railway volume (see ADR-0018)
- Deployed on Railway

## Prerequisites

- Node.js `>=22.13.0`
- pnpm (version pinned in `package.json` → `packageManager`)
- PostgreSQL connection string (`DATABASE_URL`)
- Admin session secret (`SESSION_SECRET`)
- Optional first Admin bootstrap (`ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`) when no Admin Users exist

Copy `env.example` to `.env` and fill in values.

## Commands

```bash
pnpm install
pnpm db:migrate     # dev: apply migrations / create a new one after editing schema.prisma
pnpm db:seed        # seed Instant Reward SKUs + Campaign config
pnpm dev
pnpm build
pnpm start
pnpm test
pnpm email:test you@your-domain.com th   # send one sample Participant ID email
```

`pnpm db:deploy` (`prisma migrate deploy`) applies committed migrations without creating new ones; use it in production.

## Deploy (Railway)

Build / deploy settings live on the Railway service (no `railway.json`).

1. Services: **Postgres** and **web** (this app).
2. `web` settings: builder Railpack, build `pnpm run build`, pre-deploy `pnpm run db:deploy`, start `pnpm start` (`scripts/start.mjs`: exits 0 when Railway stops the old container, so a redeploy is not reported as a crash), healthcheck `/`. Each deploy applies committed migrations under `prisma/migrations/` before starting.
3. `web` variables: `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `SESSION_SECRET`, `ADMIN_BOOTSTRAP_*`, `POSTMARK_SERVER_TOKEN`, `EMAIL_FROM`.
4. After the first deploy only, run the seed once inside the running service: `railway ssh --service web -- pnpm db:seed` (`railway run` executes locally and cannot reach `postgres.railway.internal`). Do not rerun it on a live campaign: it re-randomises SKU stock.
5. Receipt images are written to the volume mounted on `web` at `/data` (`/data/receipts/<claimId>.<ext>`). A service with a volume runs one replica and has a short downtime on every redeploy. The volume has no backup schedule.

Locally, receipts go to `./.data/receipts/` (or `RECEIPT_STORAGE_DIR`).

## Layout

- `src/app/` — routes and thin API handlers
- `src/app/admin/` — Admin login and Claim review routes
- `src/domain/` — Campaign types and validation rules
- `src/repositories/` — Prisma (PostgreSQL) and file-system receipt storage
- `src/services/` — register / claim / status / review orchestration
- `src/components/` — UI (campaign + admin)
- `src/lib/` — client helpers (non-domain)
- `src/i18n/` — th/en/zh copy
- `src/styles/` — global styles
- `prisma/` — PostgreSQL schema, migrations and seed

## Admin

Open `/admin/login`. After login, Staff and Admin can review pending Claims at `/admin/review`.

Rejecting a Claim requires a reason. Verifying awards one Campaign right (`rightsAwarded: 1`) in the current default rule.
