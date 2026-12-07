# 0017. PostgreSQL on Railway

## Status

Accepted (supersedes the MongoDB part of 0002)

## Decision

Persist all Campaign data in **PostgreSQL** via Prisma **6.19.x**, deployed with a Railway Postgres service. The layered `src/` structure and app-generated string ids (`makeId(...)`) from ADR-0002 stay as they are.

- Schema changes ship as committed Prisma migrations (`prisma/migrations/`); production applies them with `prisma migrate deploy` in the Railway service's pre-deploy command (set on the service; no `railway.json`, which Railway has deprecated). `db push` is for local experiments only.
- No data is carried over from MongoDB: the campaign had not launched, so Postgres starts empty and is seeded once.
- Postgres enforces foreign keys and gives no implicit row order, so repository list queries order explicitly (`createdAt` / `code`).
- `prisma` is a runtime dependency so the deploy image can run migrations.
- pnpm is the only package manager (`packageManager` in `package.json`, `pnpm-lock.yaml`).

## Why

Railway offers managed Postgres next to the app service on its private network; MongoDB would need an external provider. The code reached the database only through Prisma's typed client (no raw Mongo queries), so the switch is a schema/provider change, not a rewrite.
