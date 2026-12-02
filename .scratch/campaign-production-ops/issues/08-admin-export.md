# 08 — Admin Excel/CSV export

**What to build:** An Admin can export Campaign data as Excel and/or CSV for offline analysis: registrations, Claims (all statuses), Lucky Draw Coupons, and Instant Reward issuances, with enough keys to join rows. Viewer and Staff cannot export.

**Blocked by:** 07 — Admin Dashboard with search and filters

**Status:** ready-for-agent

- [ ] Admin role can export registrations, Claims, Coupons, and Instant Reward issuances
- [ ] Viewer and Staff are denied export
- [ ] Export rows include join keys across Participant, Claim, Coupon, and issuance
- [ ] Service-level tests assert logical row sets and role gate (binary Excel layout optional)
