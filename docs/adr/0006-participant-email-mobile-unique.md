# 0006. Participant uniqueness on email and mobile

A Participant is unique within the Campaign on both email and mobile. A registration attempt that reuses either value is rejected. Participant ID remains the public reference after signup, not the uniqueness key. This extends the earlier email-only rule to match Campaign anti-abuse expectations from the requirements.
