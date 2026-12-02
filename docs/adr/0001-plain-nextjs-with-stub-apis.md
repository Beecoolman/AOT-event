# 0001. Plain Next.js with stub campaign APIs

## Status

Superseded by [0002-layered-nextjs-mongo-prisma-s3.md](./0002-layered-nextjs-mongo-prisma-s3.md)

## Context

The campaign site started on vinext with Cloudflare Workers, D1, R2, and Drizzle. Continuing on that stack locked local development and hosting to Cloudflare-specific bindings while the next backend choice was still open.

## Decision

Run the app as standard Next.js. Keep the campaign UI and `/api/register`, `/api/claim`, `/api/status` contracts. Validate input in `lib/campaign.ts`, return mock successes, and discard receipt bytes. Do not wire a database or object storage in this phase.

## Consequences

- `npm run dev` uses `next` instead of vinext/wrangler.
- Forms work end-to-end for UI demos, but data is not persisted.
- Status always reports zero totals until a real store is added.
- Future persistence can replace the stub functions without changing the page UI contracts.
