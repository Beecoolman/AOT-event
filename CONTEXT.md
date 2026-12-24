# AOT Event Campaign

Online participation surface for the AOT Suvarnabhumi co-marketing campaign "A WONDERFUL JOURNEY DRIVEN by Suvarnabhumi Airport".

## Language

**Campaign**:
The time-bounded AOT co-marketing promotion at Suvarnabhumi Airport, including Instant Win and Lucky Draw entry paths.
_Avoid_: Event (ambiguous), promo

**Participant**:
A person who has registered to take part in the Campaign. Within one Campaign, both email and mobile (E.164) must be unique — either colliding value blocks a new registration. Mobile is collected as country calling code plus national number, then stored normalized as E.164.
_Avoid_: User, customer, account

**Participant ID**:
The public reference code issued after registration, in registration order: two letters plus two digits (`AA01` … `AA99`, `AB01` …). Reused for receipt submission and status checks, and hand-written on paper Lucky Draw coupons.
_Avoid_: User ID, registration number

**Claim**:
A single receipt submission by a Participant seeking campaign entries.
_Avoid_: Entry (ambiguous with Lucky Draw rights), ticket, upload

**Receipt**:
The purchase proof (details + image) attached to a Claim.
_Avoid_: Invoice, slip

**Receipt Identity**:
The unique combination of merchant, receipt number, and purchase date that identifies one Receipt for the whole Campaign. The same Receipt Identity cannot be submitted twice, including after a Claim is rejected.
_Avoid_: Duplicate key, composite key, receipt fingerprint

**Claim Status**:
Whether a Claim is awaiting review (`pending`), accepted (`verified`), or declined (`rejected`). After the first review, only an Admin may switch between `verified` and `rejected` (not back to `pending`).
_Avoid_: State, approval

**Campaign Right**:
One unit of campaign credit awarded when a Claim is verified. By default, one verified Claim grants one right (the multiplier is Campaign-configurable).
_Avoid_: Entry, ticket, point

**Lucky Draw Coupon**:
A unique draw-entry code issued when a Claim is verified. Exactly one active Coupon is created per verified Claim, linked to that Participant and Claim. Status is `valid`, `used`, or `cancelled`: `cancelled` only via Admin Claim reversal; `used` only when Staff/Admin mark redemption; neither reverses. The Campaign draw ceremony that picks winners from Coupons is outside this context’s current scope.
_Avoid_: Ticket, lottery number, entry code

**Instant Win**:
The automatic chance, evaluated when a Claim is verified, to receive an Instant Reward from an Admin-configured fixed probability table (per-SKU chances plus a no-win bucket, totaling 100%). Staff do not choose the outcome at review time. Skipped (no Instant Reward) when stock cannot be reserved, or when the Participant has already reached the Campaign-configured max non-revoked Instant Rewards; verification still succeeds.
_Avoid_: Manual gift, staff-picked reward

**Instant Reward**:
A physical or digital prize SKU that may be awarded by Instant Win. Each SKU has limited stock for the Campaign. An issuance is `awarded`, then may become `redeemed` when Staff/Admin complete handover, or `revoked` when an Admin reverses the related Claim (stock is not restored on revoke).
_Avoid_: Prize (ambiguous with Lucky Draw), gift, giveaway

**Admin User**:
A back-office operator account with one role: Viewer, Staff, or Admin. Distinct from a Participant.
_Avoid_: User (ambiguous), operator (vague)

**Audit Log Entry**:
An append-only record of who performed a sensitive Admin action, on what subject, when, and with which reason when required.
_Avoid_: Activity feed, history (vague)

**Admin Capability**:
A named permission derived from an Admin User's role (for example review Claims or export reports). Callers check capabilities instead of comparing raw role strings.
_Avoid_: Permission bit, ACL (too generic)
