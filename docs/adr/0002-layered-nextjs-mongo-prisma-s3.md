# 0002. Layered Next.js with MongoDB, Prisma 6.19, and S3

## Status

Accepted (supersedes 0001; database superseded by [0017](./0017-postgresql-on-railway.md); receipt storage superseded by [0018](./0018-receipt-storage-railway-volume.md))

## Decision

Structure the campaign app under `src/`: UI (`components/`), domain, repository, service, i18n, styles, and non-domain client helpers (`lib/`), with `src/app/` limited to routing and thin handlers.

Persist `Participant` and `Claim` in MongoDB via Prisma **6.19.x** (v7 has no MongoDB connector). Receipt details live as fields on the Claim document (not a separate collection); receipt image bytes go to S3 through the Next.js claim API. Admin Claim review uses logged-in Admin Users with roles (see ADR-0012 / ADR-0013), not a shared API key.

Receipt Identity (`merchant` + `receiptNo` + `purchaseDate`) and Participant email are unique for the Campaign. A verified Claim awards one Campaign right. Instant Win / Lucky Draw Coupon issuance are in scope for production ops (see later ADRs); this ADR’s deferral of those paths is superseded for product scope, not for the layered stack choice.
