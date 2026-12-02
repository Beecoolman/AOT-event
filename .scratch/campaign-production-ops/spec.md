Status: ready-for-agent

# Campaign production ops — Registration, Claim review, Instant Reward, Lucky Draw

Source: `docs/ requirement.pdf`  
Test seam: **Campaign services** (orchestration + memory repositories)  
Edge cases locked via `/grill-with-docs` → ADR-0003 … ADR-0015 + `CONTEXT.md`

## Problem Statement

The Campaign already has a Participant-facing website for registration and Claim/Receipt submission, but it is not yet a complete production operation. Staff cannot review Claims in a proper Admin surface with login and roles; Instant Reward stock and Lucky Draw Coupons (with QR) are missing; Participants cannot see the full outcome of an approved Claim; and there is no Dashboard, search/filter, export, or audit trail. The program team needs to keep the existing frontend and wire the system end-to-end for real Campaign use.

## Solution

Extend the existing Campaign stack so that Participants register (email + E.164 mobile unique; calling code + national number), submit Claims with Receipts, and later check status including Campaign Rights, Lucky Draw Coupons (and QR), and Instant Rewards — while Admin Users log in with roles, review Claims, run Instant Win automatically on verify, manage stock and odds, see Dashboard metrics, search/filter, export reports, and leave an audit trail. Keep the current Participant UI as the primary frontend; add Admin UI; remove shared `ADMIN_API_KEY` entirely.

## User Stories

1. As a Participant, I want to register with my name, email, residence country, country calling code, national mobile number, and PDPA consent, so that I can join the Campaign.
2. As a Participant, I want to receive a Participant ID after registration, so that I can submit Claims and check my status later.
3. As a Participant, I want registration to be blocked if my email is already used in this Campaign, so that each person has one registration identity.
4. As a Participant, I want registration to be blocked if my mobile (E.164) is already used in this Campaign, so that duplicate sign-ups by phone are prevented.
5. As a Participant, I want my language preference (th/en) recorded at registration, so that Campaign copy matches how I use the site.
6. As a Participant, I want to submit a Claim with merchant, purchase date, amount, receipt number, and a Receipt image, so that I can seek Campaign Rights.
7. As a Participant, I want my new Claim to start as pending, so that I know staff must review it before rights are awarded.
8. As a Participant, I want the system to reject a Claim that reuses an existing Receipt Identity (including after a prior rejection), so that one Receipt cannot earn rights twice.
9. As a Participant, I want clear validation errors when Claim fields or the Receipt file are invalid, so that I can fix and resubmit.
10. As a Participant, I want Receipt uploads limited to allowed file types and sizes, so that uploads stay safe and usable.
11. As a Participant, I want to check my status by Participant ID, so that I can see how many Claims are pending, verified, or rejected.
12. As a Participant, when a Claim is verified, I want to see Campaign Rights awarded, so that I know what credit I earned.
13. As a Participant, when a Claim is verified, I want to see my Lucky Draw Coupon(s), so that I know I entered the draw pool.
14. As a Participant, I want a QR Code for each Lucky Draw Coupon, so that staff can validate it without me typing the number.
15. As a Participant, when I receive an Instant Reward, I want to see which reward I got and whether it is awarded or redeemed, so that I know what to collect.
16. As a Participant, when a Claim is rejected, I want to see the rejection reason, so that I know why I did not receive rights.
17. As a Participant, I want the Participant site to work well on mobile first (and also tablet/desktop), so that I can join via QR at the airport.
18. As a Participant, I want to keep using the existing Campaign website look and flow, so that I am not asked to learn a redesigned UI.
19. As an Admin User, I want to log in to the Admin area, so that only authorized people can review Claims and manage rewards.
20. As an Admin operator, I want role-based access (Admin / Staff / Viewer), so that sensitive actions are limited to the right people.
21. As a Viewer, I want to browse Claims and Dashboard read-only, so that I can monitor the Campaign without changing data.
22. As Staff, I want to verify or reject pending Claims, so that Participants get outcomes promptly.
23. As Staff, I want to see Participant details, Receipt fields, amount, merchant, purchase date, receipt number, and Receipt image when reviewing, so that I can decide correctly.
24. As Staff, I want to require a rejection reason when rejecting a Claim, so that the decision is explainable later.
25. As Staff, I want verifying a Claim to automatically award Campaign Rights per Campaign rules, so that I do not calculate rights by hand.
26. As Staff, I want Campaign Rights per verified Claim to be configurable (default one right per qualifying Claim), so that rules can change without rewriting the product.
27. As Staff, I want verifying a Claim to create a unique Lucky Draw Coupon linked to that Participant and Claim, so that the draw entry is traceable.
28. As Staff, I want each Lucky Draw Coupon to record issue time and status (`valid` / `used` / `cancelled`), so that lifecycle is clear.
29. As Staff, I want verifying a Claim to run Instant Win automatically (I do not pick the SKU), so that outcomes follow published odds.
30. As Staff, I want Instant Reward stock to decrease only when an issuance is successfully awarded, so that inventory stays accurate.
31. As an Admin, I want to define Instant Reward SKUs, stock, Instant Win probability table (including no-win), and max Instant Rewards per Participant, so that Campaign rules are configurable.
32. As an Admin, I want to see remaining Instant Reward stock, so that I know when a reward is exhausted.
33. As Staff, I want verify to still succeed when Instant Win cannot award (stock miss or Participant at cap), so that the receipt queue is not blocked.
34. As Staff, I want to scan or look up a Lucky Draw Coupon via QR and see status plus Participant ID without full email/mobile in the public scan result.
35. As Staff, I want a Dashboard showing registration count, Claim totals by Claim Status, Lucky Draw Coupon count, Instant Rewards issued, and remaining stock, so that I can run the Campaign day-to-day.
36. As Staff, I want to search Participants and Claims by name, mobile, receipt number, and Coupon number, so that I can find a case quickly.
37. As Staff, I want to filter by date, Claim Status, merchant, and reward type, so that I can narrow operational queues.
38. As an Admin, I want to export Excel/CSV of registrations, Claims, Lucky Draw Coupons, and Instant Reward issuances, so that stakeholders can analyze offline.
39. As an Admin, I want sensitive Admin actions written to an Audit Log Entry with who, what, when, and reason when required, so that we can investigate disputes.
40. As an Admin, I want Receipt images stored in production object storage and viewable in Admin review, so that evidence is durable and accessible.
41. As a developer, I want Participant APIs to keep working with the existing frontend contracts where possible, so that UI rework stays minimal.
42. As a developer, I want all `ADMIN_API_KEY` auth removed from the codebase, so that Admin access is login-only.
43. As a Campaign operator, I want duplicate Receipt Identity enforcement to remain hard (merchant + receipt number + purchase date), so that one Receipt cannot be reused.
44. As a Campaign operator, I want amount stored for review and reporting without being part of Receipt Identity, so that staff can spot anomalies.
45. As a Participant, I want to submit multiple Claims over the Campaign period (each with a distinct Receipt Identity), so that I can earn multiple rights when rules allow.
46. As Staff, I want only `pending` Claims to be initially reviewable by Staff, so that first-pass review is clear.
47. As an Admin, I want to reverse Claim Status between `verified` and `rejected` (not back to `pending`) with a reason, so that mistakes can be corrected.
48. As Staff, I want Coupon QR validation to work without putting raw PII in the QR content, so that privacy risk is reduced.
49. As a Campaign operator, I want Instant Win evaluation and Lucky Draw Coupon issuance to happen as part of successful verification, so that Participants do not need a second manual step.
50. As a developer, I want domain vocabulary from CONTEXT.md preserved in APIs and docs, so that the team stays consistent.
51. As a Campaign operator, I want production deployment of the wired system (DB + storage + Admin + Participant flows), so that the Campaign can run for real traffic.
52. As Staff, I want list views of pending Claims prioritized for review, so that the queue is workable under volume.
53. As an Admin, I want export files to include enough keys to join Participant, Claim, Coupon, and reward rows, so that finance/ops can reconcile.
54. As a Participant, I want status checks to reflect Instant Rewards and Coupons only after verification completes, so that I do not see provisional entries.
55. As Staff or Admin, I want to mark a Lucky Draw Coupon as `used` after on-site check-in, so that redemption is tracked (no un-use).
56. As Staff or Admin, I want to mark an Instant Reward issuance as `redeemed` when handing over the prize, so that collection is tracked.
57. As an Admin, I want the first Admin User created via one-time env bootstrap when none exist, so that the system can start without a shared API key.
58. As a Viewer, I want to be unable to verify/reject, export, change config, or manage Admin Users, so that monitoring stays read-only.
59. As a Campaign operator, I want no automatic minimum-spend rejection on submit, so that Staff decide eligibility from the Receipt at review time.
60. As a Participant, I want Instant Win to be eligible on each verified Claim until I hit the configured per-Participant Instant Reward cap, so that repeat purchases can still win within limits.

## Implementation Decisions

1. **Primary test/implementation seam remains Campaign services.** Orchestrate register, submit Claim, review Claim, Admin Claim reversal, Participant status, Instant Win, Lucky Draw Coupon issuance/lookup/mark-used, Instant Reward redeem, Admin listing/metrics/export, and audit append through service-layer functions. Persist via repositories; keep `app/` handlers thin.

2. **Keep the layered Next.js architecture (ADR-0002).** UI / domain / repository / service / i18n / API under `src/`; MongoDB via Prisma 6.19.x; Receipt image bytes in S3. Do not reopen the Cloudflare/vinext stack.

3. **Preserve Participant frontend.** Do not redesign the Campaign marketing UI. Extend registration for calling code + national mobile; extend status for rights, Coupons, QR, Instant Rewards. Build Admin as a separate surface.

4. **Domain vocabulary** is defined in `CONTEXT.md` (including Lucky Draw Coupon, Instant Win, Instant Reward, Admin User, Audit Log Entry). Map PDF “Approve/Approved” to Claim Status `verified`.

5. **Instant Win / Lucky Draw Coupons are in scope** for production ops (ADR-0002 scope note updated; ceremony out of scope per ADR-0015). Instant Win is automatic on verify — Staff do not pick SKUs.

6. **Registration uniqueness (ADR-0006, ADR-0014).** Email unique; mobile unique as E.164. UI collects country calling code + national number separately from residence `country` (prefill allowed; not forced). Invalid national numbers rejected at register.

7. **Receipt Identity uniqueness** stays `merchant` + `receiptNo` + `purchaseDate`, including after rejection. Amount is stored/shown but not part of the key. No automatic minimum-spend gate (ADR-0008); Staff enforce Campaign spend rules at review.

8. **Rights on verify.** Configurable multiplier (default 1 Campaign Right per verified Claim). Rejected Claims award zero.

9. **On successful verify (first pass or Admin reverse to verified), in one orchestration:**
   - set Claim Status `verified`, `rightsAwarded`, `reviewedAt`; clear/supersede rejection reason as appropriate
   - create a new Lucky Draw Coupon (`valid`) linked to Participant + Claim
   - run Instant Win from fixed probability table (ADR-0007); atomically reserve stock on win
   - if stock miss or Participant at max non-revoked Instant Rewards (ADR-0003, ADR-0009): no Instant Reward; verify still succeeds
   - on Instant Win success: create Instant Reward issuance `awarded`
   - append Audit Log Entry

10. **Reject path (Staff on pending, or Admin reverse to rejected).** Require reason; no rights; no new Coupon; cancel existing Coupon if reversing from verified; revoke Instant Reward issuance without restoring stock (ADR-0004); audit.

11. **Admin Claim reversal (ADR-0004).** Only Admin role; only `verified` ↔ `rejected`; never back to `pending`. Reversal always requires reason + audit.

12. **Lucky Draw Coupon (ADR-0005).** Statuses `valid` | `used` | `cancelled`. `cancelled` only via Admin Claim reversal. `used` only Staff/Admin mark; irreversible. QR encodes opaque reference; lookup returns status + Participant ID without full email/mobile in the public result.

13. **Instant Reward issuance (ADR-0010).** Statuses `awarded` | `redeemed` | `revoked`. Cap counts non-revoked issuances only. Stock decremented on award; not restored on revoke.

14. **Instant Win config (ADR-0007, ADR-0009).** Admin configures per-SKU probabilities + no-win bucket (= 100%), SKU stock, and max Instant Rewards per Participant.

15. **Admin auth (ADR-0012, ADR-0013).** Login + roles only. Remove `ADMIN_API_KEY` from code, env docs, and README. Bootstrap first Admin via `ADMIN_BOOTSTRAP_EMAIL` + `ADMIN_BOOTSTRAP_PASSWORD` when zero Admin Users exist; ignored for creation afterward. No public Admin signup.

16. **Admin permissions (ADR-0011).**
   - Viewer: Dashboard, search, Claim detail (incl. receipt image), Coupon lookup
   - Staff: Viewer + pending verify/reject + mark Coupon `used` + mark Instant Reward `redeemed`
   - Admin: Staff + Claim reversal + export + Instant Win/stock/cap config + Admin User management

17. **Dashboard / search / filter / export / audit** as previously specified; export is Admin-only.

18. **Receipt storage** remains S3; enforce content-type and size limits; Admin can view images.

19. **Schema growth.** AdminUser, LuckyDrawCoupon, InstantRewardSku, InstantRewardIssuance, AuditLog; Claim `rejectionReason` (+ reviewer id as useful); Participant mobile as E.164 (+ calling code fields if needed for UI).

20. **Participant status API** includes rights totals, Coupons (id/status/QR), Instant Reward issuances (SKU + status), Claims with rejection reasons when rejected.

21. **i18n.** Participant th/en; Admin Thai-first unless already bilingual.

## Testing Decisions

1. **Good tests assert external behavior at the Campaign services seam**, not Prisma/S3/React internals. Use memory repositories as today.

2. **Cover at least:**
   - register success; duplicate email; duplicate E.164 mobile (including calling-code variants that normalize equal)
   - submit Claim → pending; duplicate Receipt Identity after reject → conflict; invalid file → rejected; amount ≤ 0 rejected; no auto min-spend beyond that
   - verify → rights; Coupon `valid`; Instant Win award decrements stock; audit written
   - verify with stock miss or at Participant cap → still verified + Coupon; no Instant Reward
   - reject requires reason; no rights/Coupon/reward
   - Staff cannot reverse non-pending; Admin can reverse verified ↔ rejected with cascading rights/Coupon/reward effects; stock not restored on revoke
   - Coupon mark `used` irreversible; Instant Reward mark `redeemed`
   - role gates per ADR-0011; export Admin-only
   - bootstrap creates first Admin only when none exist; no API-key auth path remains
   - Participant status aggregates Claims, rights, Coupons, Instant Rewards

3. **Prior art:** `tests/campaign-services.test.mjs` and `tests/domain-campaign.test.mjs`.

4. **No browser E2E required** for the first AFK slices unless a ticket scopes it.

## Out of Scope

- Redesigning the Participant marketing/Campaign frontend visual system
- Cloudflare Workers / D1 / R2 / vinext migration
- Full CRM, email/SMS marketing blasts, or payment processing
- Physical prize logistics beyond Instant Reward issuance / redeem / stock accounting
- Public self-serve “mark Coupon used” or “mark reward redeemed”
- Multi-Campaign tenancy
- Changing Receipt Identity to include amount
- Automated OCR of Receipt images
- Replacing MongoDB or Prisma 6.19 for this phase
- **Lucky Draw ceremony** (selecting winners from Coupons) — ADR-0015
- Keeping or dual-supporting `ADMIN_API_KEY`
- Automatic minimum-spend enforcement at submit/verify (beyond amount > 0)

## Further Notes

- Source PDF filename is `docs/ requirement.pdf` (leading space in the filename).
- Example Instant Reward stock from the PDF (A/B/C quantities) is config data, not hard-coded logic.
- Keep existing Participant ID generation unless ops explicitly requires the PDF `AOT2569-…` pattern (would need a new ADR).
- Authoritative edge-case decisions: ADR-0003 through ADR-0015; glossary: `CONTEXT.md`.
- Next: `/to-tickets` → `.scratch/campaign-production-ops/issues/`.
