# 06 — Mark Lucky Draw Coupon used and Instant Reward redeemed

**What to build:** Staff and Admin can mark a Lucky Draw Coupon as `used` after on-site check-in and mark an Instant Reward issuance as `redeemed` after handover. Neither transition can be undone. Actions are audited. Participants see updated statuses on status check.

**Blocked by:** 03 — Lucky Draw Coupon on verify with QR lookup and Participant status; 04 — Instant Win on verify with odds, stock, cap, and Admin config

**Status:** ready-for-agent

- [ ] Staff or Admin can mark a `valid` Coupon as `used`; Viewer cannot; `used`/`cancelled` cannot return to `valid`
- [ ] Staff or Admin can mark an `awarded` Instant Reward issuance as `redeemed`; Viewer cannot; `redeemed`/`revoked` cannot return to `awarded`
- [ ] Each mark writes an Audit Log Entry
- [ ] Participant status reflects `used` Coupons and `redeemed` issuances
- [ ] Service-level tests cover happy paths, role gates, and irreversibility
