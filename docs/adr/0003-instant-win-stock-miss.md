# 0003. Instant Win stock miss does not block Claim verification

When Instant Win selects a reward but stock cannot be reserved (exhausted or lost a race), treat the outcome as no Instant Reward. The Claim still becomes verified, Campaign Rights and the Lucky Draw Coupon are still issued, stock never goes negative, and staff do not pick a substitute SKU at review time. Alternatives considered: fail the whole verify, or re-draw another SKU — rejected because ops must clear the receipt queue even when prizes run out, and re-draw quietly changes published odds.
