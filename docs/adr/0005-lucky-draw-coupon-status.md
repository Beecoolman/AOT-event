# 0005. Lucky Draw Coupon status transitions

Coupon status is `valid`, `used`, or `cancelled`. `cancelled` is set only by the system when an Admin reverses a verified Claim to rejected. `used` is set only by Staff or Admin after on-site redemption/check-in, with an audit entry. Neither `used` nor `cancelled` can be reversed. QR lookup returns status plus Participant ID without exposing full email or mobile in the public scan result.
