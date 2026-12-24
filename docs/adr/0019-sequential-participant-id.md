# 0019. Sequential four-character Participant ID

Participant IDs are two letters followed by two digits, issued in registration order: `AA01` … `AA99`, `AB01` … `ZZ99` (66,924 IDs). Participants hand-write the ID on a paper Lucky Draw coupon, so it must be short and easy to copy. This replaces the random `WIM-69-…` ID; any already issued stay valid.

The number comes from a `ParticipantCounter` row incremented in the same transaction as the insert, so concurrent registrations never share an ID and a rejected registration leaves no gap.

Consequence: IDs are guessable. Anything keyed only by Participant ID (the public status check and receipt submission) must not expose contact details.
