# aot-event

Campaign site for **THE WONDER IN MOTION** (AOT Suvarnabhumi co-marketing).

## Stack

- Next.js (App Router)
- React
- Tailwind CSS
- Prisma ORM **6.19.x** + PostgreSQL (see ADR-0017)
- Amazon S3 for receipt images
- Deployed on Railway

## Prerequisites

- Node.js `>=22.13.0`
- pnpm (version pinned in `package.json` → `packageManager`)
- PostgreSQL connection string (`DATABASE_URL`)
- S3 bucket credentials (`AWS_*`)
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
```

`pnpm db:deploy` (`prisma migrate deploy`) applies committed migrations without creating new ones; use it in production.

## Deploy (Railway)

`railway.json` holds the build / pre-deploy / start commands.

1. Add a **PostgreSQL** service and an app service connected to this repo.
2. On the app service set `DATABASE_URL=${{Postgres.DATABASE_URL}}` plus `SESSION_SECRET`, `ADMIN_BOOTSTRAP_*` and `AWS_*`.
3. Each deploy runs `pnpm run db:deploy` before starting, so schema changes ship as files under `prisma/migrations/`.
4. After the first deploy only, run the seed once: `railway run pnpm db:seed`. Do not rerun it on a live campaign: it re-randomises SKU stock.

## Layout

- `src/app/` — routes and thin API handlers
- `src/app/admin/` — Admin login and Claim review routes
- `src/domain/` — Campaign types and validation rules
- `src/repositories/` — Prisma (PostgreSQL) and S3 adapters
- `src/services/` — register / claim / status / review orchestration
- `src/components/` — UI (campaign + admin)
- `src/lib/` — client helpers (non-domain)
- `src/i18n/` — th/en copy
- `src/styles/` — global styles
- `prisma/` — PostgreSQL schema, migrations and seed

## Admin

Open `/admin/login`. After login, Staff and Admin can review pending Claims at `/admin/review`.

Rejecting a Claim requires a reason. Verifying awards one Campaign right (`rightsAwarded: 1`) in the current default rule.
