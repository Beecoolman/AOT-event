# 07 — Admin Dashboard with search and filters

**What to build:** Logged-in Admin Users (Viewer and above) see a Dashboard of Campaign operational counts and can search/filter Claims and related records to find cases quickly.

**Blocked by:** 03 — Lucky Draw Coupon on verify with QR lookup and Participant status; 04 — Instant Win on verify with odds, stock, cap, and Admin config

**Status:** ready-for-agent

- [ ] Dashboard shows at least: Participant count; Claim totals and counts by Claim Status; Lucky Draw Coupon count; Instant Rewards issued; remaining stock per SKU
- [ ] Search works by name, mobile, receipt number, and Coupon number
- [ ] Filters work by date range, Claim Status, merchant, and reward type
- [ ] Viewer can use Dashboard/search/filter read-only; counts stay consistent with verify/reject/issue flows
- [ ] Service-level tests cover metric aggregation after known review/issue sequences and basic search/filter matching
