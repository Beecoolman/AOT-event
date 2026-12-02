# 05 — Admin Claim Status reversal between verified and rejected

**What to build:** An Admin can reverse a Claim between `verified` and `rejected` (never back to `pending`) with a required reason and audit trail. Reversing away from verified withdraws that Claim’s Campaign Rights, cancels its Lucky Draw Coupon, and revokes Instant Reward issuances without restoring stock. Reversing to verified re-runs normal verify outcomes.

**Blocked by:** 01 — Admin login replaces API key with rejection reason and audit; 03 — Lucky Draw Coupon on verify with QR lookup and Participant status; 04 — Instant Win on verify with odds, stock, cap, and Admin config

**Status:** ready-for-agent

- [ ] Only the Admin role can reverse Claim Status; Staff cannot
- [ ] Allowed transitions are only `verified` ↔ `rejected` (not to `pending`)
- [ ] Every reversal requires a non-empty reason and an Audit Log Entry
- [ ] `verified` → `rejected` withdraws that Claim’s Campaign Rights, sets related Coupon to `cancelled`, sets related Instant Reward issuances to `revoked`, and does not restore stock
- [ ] `rejected` → `verified` re-runs verify outcomes (rights, new Coupon, Instant Win subject to stock/cap)
- [ ] Service-level tests cover role gate, illegal transitions, and cascade side effects including no stock restore
