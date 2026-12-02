# 03 — Lucky Draw Coupon on verify with QR lookup and Participant status

**What to build:** When a Claim is verified, the Participant receives exactly one Lucky Draw Coupon linked to that Claim. They can see it (with QR) on status check. Staff can look up the Coupon by opaque QR reference and see status plus Participant ID without full email/mobile in the public scan result.

**Blocked by:** 01 — Admin login replaces API key with rejection reason and audit

**Status:** ready-for-agent

- [ ] Verifying a pending Claim creates one Coupon with status `valid`, unique across the Campaign, linked to Participant and Claim
- [ ] Rejecting a Claim creates no Coupon
- [ ] Participant status exposes Coupons (id, status, QR payload/reference) for verified Claims
- [ ] Staff/Admin Coupon lookup by opaque reference returns Coupon status and Participant ID without exposing full email/mobile in the QR content itself
- [ ] Audit records Coupon issuance as part of verify where appropriate
- [ ] Service-level tests cover Coupon on verify, no Coupon on reject, uniqueness, and lookup privacy shape
