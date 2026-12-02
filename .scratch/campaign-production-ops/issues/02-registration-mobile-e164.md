# 02 — Registration with country calling code and E.164 mobile uniqueness

**What to build:** A Participant registers with a separate country calling code and national mobile number (distinct from residence country). Mobile is stored and de-duplicated as E.164 alongside unique email, matching Campaign anti-abuse rules.

**Blocked by:** None — can start immediately.

**Status:** done

- [x] Registration UI collects country calling code and national number separately from residence `country`
- [x] Mobile is persisted normalized as E.164; duplicate E.164 (including equivalent calling-code variants) is rejected
- [x] Duplicate email continues to be rejected
- [x] Invalid or too-short national numbers for the selected calling code are rejected
- [x] Residence country does not force the calling code (prefill allowed)
- [x] Service-level tests cover success, duplicate email, duplicate mobile, and invalid mobile shapes

## Comments

- Implemented from designer packet: native select + national tel, soft +66 default, trunk-zero strip to E.164, Prisma `@unique` on mobile.
