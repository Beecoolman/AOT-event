import { can, makeId, rightsForReviewedClaim, text } from "../domain/campaign.ts";
import type { AdminUser, Claim, ClaimStatus } from "../domain/types.ts";
import type { ClaimRepository } from "../repositories/types.ts";
import {
  applyVerifiedClaimOutcomes,
  type VerifyOutcomesDeps,
} from "./apply-verify-outcomes.ts";

export type ReviewClaimInput = {
  claimId: unknown;
  status: unknown;
  reason?: unknown;
  actor: Pick<AdminUser, "id" | "role">;
  /** Test seam for Instant Win draw (0..1). */
  randomUnit?: number;
};

export type ReviewClaimResult =
  | { ok: true; claim: Claim; message: string }
  | { ok: false; error: string; status: number };

function parseReviewStatus(value: unknown): Extract<ClaimStatus, "verified" | "rejected"> | null {
  return value === "verified" || value === "rejected" ? value : null;
}

export type ReviewClaimDeps = { claims: ClaimRepository } & VerifyOutcomesDeps;

export async function reviewClaim(
  input: ReviewClaimInput,
  deps: ReviewClaimDeps,
): Promise<ReviewClaimResult> {
  if (!can(input.actor.role, "reviewClaims")) {
    return { ok: false, error: "You do not have permission to review claims.", status: 403 };
  }

  const claimId = text(input.claimId, 40).toUpperCase();
  const status = parseReviewStatus(input.status);
  const reason = text(input.reason, 500);

  if (!claimId || !status) {
    return {
      ok: false,
      error: "Provide a claim ID and status of verified or rejected.",
      status: 400,
    };
  }

  if (status === "rejected" && !reason) {
    return {
      ok: false,
      error: "Provide a rejection reason.",
      status: 400,
    };
  }

  const existing = await deps.claims.findById(claimId);
  if (!existing) {
    return { ok: false, error: "Claim was not found.", status: 404 };
  }
  if (existing.status !== "pending") {
    return {
      ok: false,
      error: "Only pending claims can be reviewed.",
      status: 409,
    };
  }

  const config = await deps.campaignConfig.getOrCreateDefault();
  const claim = await deps.claims.reviewWithAudit({
    id: claimId,
    status,
    rightsAwarded: rightsForReviewedClaim(status, config.rightsPerVerifiedClaim),
    rejectionReason: status === "rejected" ? reason : null,
    reviewedAt: new Date(),
    audit: {
      id: makeId("AUD"),
      actorAdminUserId: input.actor.id,
      action: status === "verified" ? "claim.verified" : "claim.rejected",
      subjectType: "Claim",
      subjectId: claimId,
      reason: status === "rejected" ? reason : null,
      createdAt: new Date(),
    },
  });

  if (!claim) {
    return {
      ok: false,
      error: "Only pending claims can be reviewed.",
      status: 409,
    };
  }

  if (status === "verified") {
    await applyVerifiedClaimOutcomes(claim, input.actor, deps, {
      randomUnit: input.randomUnit,
    });
  }

  return {
    ok: true,
    claim,
    message: status === "verified" ? "Claim verified." : "Claim rejected.",
  };
}
