import type { ClaimStatus } from "./types.ts";

/** Rights granted when a Claim is verified (from CampaignConfig; default 1). */
export function rightsForReviewedClaim(
  status: Extract<ClaimStatus, "verified" | "rejected">,
  rightsPerVerifiedClaim = 1,
) {
  return status === "verified" ? rightsPerVerifiedClaim : 0;
}
