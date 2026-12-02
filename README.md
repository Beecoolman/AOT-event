# aot-event

Campaign site for **THE WONDER IN MOTION** (AOT Suvarnabhumi co-marketing).

## Stack

- Next.js (App Router)
- React
- Tailwind CSS
- Prisma ORM **6.19.x** + MongoDB
- Amazon S3 for receipt images

## Prerequisites

- Node.js `>=22.13.0`
- MongoDB connection string (`DATABASE_URL`)
- S3 bucket credentials (`AWS_*`)
- Admin session secret (`SESSION_SECRET`)
- Optional first Admin bootstrap (`ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`) when no Admin Users exist

Copy `env.example` to `.env` and fill in values.

## Commands

```bash
npm install
npm run db:push
npm run dev
npm run build
npm start
npm test
```

## Layout

- `src/app/` — routes and thin API handlers
- `src/app/admin/` — Admin login and Claim review routes
- `src/domain/` — Campaign types and validation rules
- `src/repositories/` — Prisma (MongoDB) and S3 adapters
- `src/services/` — register / claim / status / review orchestration
- `src/components/` — UI (campaign + admin)
- `src/lib/` — client helpers (non-domain)
- `src/i18n/` — th/en copy
- `src/styles/` — global styles
- `prisma/` — MongoDB schema

## Admin

Open `/admin/login`. After login, Staff and Admin can review pending Claims at `/admin/review`.

Rejecting a Claim requires a reason. Verifying awards one Campaign right (`rightsAwarded: 1`) in the current default rule.
