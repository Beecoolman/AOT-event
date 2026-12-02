# 04 — Instant Win on verify with odds, stock, cap, and Admin config

**What to build:** Verifying a Claim runs Instant Win automatically from an Admin-configured probability table. Wins reserve stock and create an `awarded` Instant Reward issuance. Stock misses and per-Participant caps skip the reward without blocking verify. Admin can configure SKUs, odds (including no-win), stock, and max Instant Rewards per Participant. Participants see issuances on status.

**Blocked by:** 01 — Admin login replaces API key with rejection reason and audit

**Status:** ready-for-agent

- [ ] Admin (role) can configure Instant Reward SKUs, remaining/total stock, fixed probability table summing to 100% with a no-win bucket, and max non-revoked Instant Rewards per Participant
- [ ] On verify, Instant Win runs without Staff picking a SKU; a win atomically reserves stock and creates an `awarded` issuance
- [ ] Stock miss or Participant at cap yields no Instant Reward while Claim still becomes verified and still receives other verify outcomes already in place (rights; Coupon if ticket 03 is done)
- [ ] Stock never goes negative under concurrent verifies
- [ ] Participant status shows Instant Reward issuances (SKU and status)
- [ ] Viewer cannot change Instant Win config; Admin can
- [ ] Service-level tests cover win+stock decrement, stock miss, cap skip, probability table validation, and role gate on config
