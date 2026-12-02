import { can, makeId, rightsForReviewedClaim, text } from "../domain/campaign.ts";
import type { AdminUser, Claim, ClaimStatus } from "../domain/types.ts";
import type { ClaimRepository } from "../repositories/types.ts";
import {
  applyVerifiedClaimOutcomes,
  withdrawVerifiedClaimOutcomes,
  type VerifyOutcomesDeps,
} from "./apply-verify-outcomes.ts";

export type ReverseClaimStatusInput = {
  claimId: unknown;
  status: unknown;
  reason: unknown;
  actor: Pick<AdminUser, "id" | "role">;
  randomUnit?: number;
};

export type ReverseClaimStatusResult =
  | { ok: true; claim: Claim; message: string }
  | { ok: false; error: string; status: number };

function parseTargetStatus(value: unknown): Extract<ClaimStatus, "verified" | "rejected"> | null {
  return value === "verified" || value === "rejected" ? value : null;
}

export type ReverseClaimStatusDeps = { claims: ClaimRepository } & VerifyOutcomesDeps;

export async function reverseClaimStatus(
  input: ReverseClaimStatusInput,
  deps: ReverseClaimStatusDeps,
): Promise<ReverseClaimStatusResult> {
  if (!can(input.actor.role, "reverseClaimStatus")) {
    return { ok: false, error: "You do not have permission to reverse claim status.", status: 403 };
  }

  const claimId = text(input.claimId, 40).toUpperCase();
  const toStatus = parseTargetStatus(input.status);
  const reason = text(input.reason, 500);

  if (!claimId || !toStatus) {
    return {
      ok: false,
      error: "Provide a claim ID and status of verified or rejected.",
      status: 400,
    };
  }

  if (!reason) {
    return { ok: false, error: "Provide a reversal reason.", status: 400 };
  }

  const existing = await deps.claims.findById(claimId);
  if (!existing) {
    return { ok: false, error: "Claim was not found.", status: 404 };
  }

  if (existing.status === "pending") {
    return {
      ok: false,
      error: "Pending claims cannot be reversed; use review instead.",
      status: 409,
    };
  }

  if (existing.status === toStatus) {
    return {
      ok: false,
      error: "Claim already has that status.",
      status: 409,
    };
  }

  if (existing.status !== "verified" && existing.status !== "rejected") {
    return { ok: false, error: "Claim status cannot be reversed.", status: 409 };
  }

  const fromStatus = existing.status;
  const config = await deps.campaignConfig.getOrCreateDefault();

  const claim = await deps.claims.reverseWithAudit({
    id: claimId,
    fromStatus,
    toStatus,
    rightsAwarded: rightsForReviewedClaim(toStatus, config.rightsPerVerifiedClaim),
    rejectionReason: toStatus === "rejected" ? reason : null,
    reviewedAt: new Date(),
    audit: {
      id: makeId("AUD"),
      actorAdminUserId: input.actor.id,
      action: "claim.status_reversed",
      subjectType: "Claim",
      subjectId: claimId,
      reason,
      createdAt: new Date(),
    },
  });

  if (!claim) {
    return { ok: false, error: "Claim status could not be reversed.", status: 409 };
  }

  if (fromStatus === "verified" && toStatus === "rejected") {
    await withdrawVerifiedClaimOutcomes(claimId, deps);
  }

  if (toStatus === "verified") {
    await applyVerifiedClaimOutcomes(claim, input.actor, deps, {
      randomUnit: input.randomUnit,
    });
  }

  return {
    ok: true,
    claim,
    message: `Claim reversed to ${toStatus}.`,
  };
}
