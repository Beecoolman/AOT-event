Status: ready-for-agent

# Admin Dashboard redesign — full ops surface

Source: `/grill-with-docs` + `/impeccable` (2026-07-31)  
Related: `.scratch/campaign-production-ops/spec.md` (esp. US 19–39, 52–58), issues `07`–`09`, ADR-0011 / 0016  
Test seam: Campaign services (metrics, search/filter, review, coupon/reward actions, export, audit, admin users)

## Problem Statement

Admin today is login + Claim-ID review form only. Operators cannot monitor Campaign-wide counts, work a Claim queue from a table, or reach Coupon / Instant Reward / export / audit / Admin User flows from one product dashboard.

## Solution

Rebuild Admin as a **product-tool dashboard** (not campaign marketing UI): shell + capability-gated menus, real APIs, real data, Thai-only copy. Deliver the full menu set (P3) in one round, wiring APIs so each surface shows live system data.

**Scope absorption (advisor):** This round is not UI-only. Prisma/services today lack Lucky Draw Coupon, Instant Reward SKU/issuance, and Instant Win config. Shipping real Coupons / Instant Rewards / Overview stock metrics requires completing production-ops domain work in issues **03–09** (schema + verify orchestration + mark-used/redeemed + dashboard/search + export + Admin Users) alongside the Admin shell. Ceremony (ADR-0015) stays out of scope.

## Confirmed decisions (grilling)

1. **Scope:** Full production Admin IA + real APIs (not visual reskin, not placeholder-only).
2. **Menus:** Overview · Claims · Participants · Lucky Draw Coupons · Instant Rewards (config tab for Admin) · Exports · Audit Log (Admin-only) · Admin Users (Admin-only). Gate by Admin Capability (ADR-0011).
3. **Home:** Overview for every role; shortcut to pending Claims count.
4. **Claims UX:** Table-first; full detail page when Receipt image / multi-field decision; dialog for single short actions (e.g. mark Coupon `used`, mark Instant Reward `redeemed`).
5. **Visual:** Product register — restrained tool UI; light AOT accents (navy / sky / gold); do not dress as Participant campaign.
6. **Delivery:** P3 — all menus in this round; build APIs alongside UI; show only real data (no fake metrics).
7. **Viewport:** Desktop-first; tablet acceptable; not mobile-equal.
8. **Language:** Thai-only UI; keep domain terms from `CONTEXT.md` (Claim, Participant ID, etc.).
9. **Freshness:** Client SWR — show last payload immediately; poll every 20s while tab focused; pause when hidden; invalidate immediately after mutations.
10. **Audit visibility:** Add Admin Capability `viewAuditLog` (Admin role only); UI and API must use `can(...)`, not raw `role === "Admin"` checks (ADR-0016).
11. **Exports:** On-demand synchronous **CSV** download this round (Excel deferred until a spreadsheet library is added); do not persist export artifacts on the server.
12. **Admin Users:** Creating an Admin User sets an initial password in-admin (no public invite). Forbid demoting/deleting the last remaining Admin (lockout guard).

## Implementation order (within P3)

0. Spec locks (this file)  
1. Schema + repos: Coupon, InstantRewardSku, InstantRewardIssuance (+ Instant Win config)  
2. Expand verify orchestration (issues 03–04) + Claim reversal (05)  
3. Mark Coupon `used` / Instant Reward `redeemed` (06)  
4. Admin shell + capability nav + SWR (can parallel after 0–1)  
5. Claims list/search/filter + detail + review  
6. Overview metrics API (07)  
7. Participants / Coupons / Instant Rewards (+ config tab) UIs  
8. Exports → Audit Log read → Admin Users  
9. Service-seam tests + reviewer  

Do not ship Coupons / Instant Rewards / stock metrics UI against missing schema or verify path.

## Out of Scope

- Participant marketing / Campaign frontend redesign
- Lucky Draw ceremony (ADR-0015)
- Mobile-equal Admin layout
- EN toggle on Admin
- Redis / server metrics cache
- Fake/demo dashboard numbers

## Success criteria

- Logged-in Admin User lands on Overview with live aggregates (Participant count; Claims by Claim Status; Lucky Draw Coupon count; Instant Rewards issued; remaining stock per SKU) when data exists.
- Each menu is reachable per role and backed by real read (and write where capability allows) APIs.
- Staff can process pending Claims from table → detail; short status actions use dialogs.
- Polling/SWR behavior matches decision 9; no fabricated KPIs.
