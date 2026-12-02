# 0009. Instant Win per Claim with configurable per-Participant cap

Every Claim verification may run Instant Win (including Admin reverse from rejected to verified). A Campaign-configurable maximum limits how many non-revoked Instant Rewards one Participant may hold. When the Participant is already at that cap, verification still succeeds and still issues Campaign Rights and a Lucky Draw Coupon, but Instant Win awards nothing further — same fail-open pattern as a stock miss (ADR-0003).
