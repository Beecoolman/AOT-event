import { newLuckyDrawCouponIdentity } from "../domain/coupon.ts";
import { drawInstantWin } from "../domain/instant-win.ts";
import { makeId } from "../domain/text.ts";
import type { AdminUser, Claim, InstantRewardIssuance, LuckyDrawCoupon } from "../domain/types.ts";
import type {
  CampaignConfigRepository,
  InstantRewardIssuanceRepository,
  InstantRewardSkuRepository,
  LuckyDrawCouponRepository,
} from "../repositories/campaign-ops-types.ts";
import type { AuditLogRepository } from "../repositories/admin-types.ts";

export type VerifyOutcomesDeps = {
  campaignConfig: CampaignConfigRepository;
  coupons: LuckyDrawCouponRepository;
  instantRewardSkus: InstantRewardSkuRepository;
  instantRewardIssuances: InstantRewardIssuanceRepository;
  auditLogs: AuditLogRepository;
};

export type VerifyOutcomesResult = {
  coupon: LuckyDrawCoupon;
  issuance: InstantRewardIssuance | null;
};

/**
 * Side effects after a Claim becomes verified: Lucky Draw Coupon + Instant Win (ADR-0003/0007/0009).
 * Stock miss and per-participant cap skip the reward without failing verify.
 */
export async function applyVerifiedClaimOutcomes(
  claim: Claim,
  actor: Pick<AdminUser, "id">,
  deps: VerifyOutcomesDeps,
  options: { randomUnit?: number } = {},
): Promise<VerifyOutcomesResult> {
  const now = new Date();
  const existingCoupon = await deps.coupons.findByClaimId(claim.id);
  if (existingCoupon) {
    if (existingCoupon.status === "cancelled") {
      await deps.coupons.deleteById(existingCoupon.id);
    } else {
      // Already has a non-cancelled coupon for this claim (should not happen on first verify).
      return { coupon: existingCoupon, issuance: null };
    }
  }

  const identity = newLuckyDrawCouponIdentity();
  const coupon = await deps.coupons.create({
    id: identity.id,
    claimId: claim.id,
    participantId: claim.participantId,
    qrReference: identity.qrReference,
    status: "valid",
    issuedAt: now,
    createdAt: now,
  });

  await deps.auditLogs.append({
    id: makeId("AUD"),
    actorAdminUserId: actor.id,
    action: "coupon.issued",
    subjectType: "LuckyDrawCoupon",
    subjectId: coupon.id,
    reason: null,
    createdAt: now,
  });

  const config = await deps.campaignConfig.getOrCreateDefault();
  const nonRevoked = await deps.instantRewardIssuances.countNonRevokedByParticipantId(
    claim.participantId,
  );
  if (nonRevoked >= config.maxInstantRewardsPerParticipant) {
    return { coupon, issuance: null };
  }

  const skus = await deps.instantRewardSkus.listAll();
  const skuId = drawInstantWin(skus, config.noWinProbabilityPercent, options.randomUnit);
  if (!skuId) {
    return { coupon, issuance: null };
  }

  const reserved = await deps.instantRewardSkus.tryDecrementStock(skuId);
  if (!reserved) {
    return { coupon, issuance: null };
  }

  const issuance = await deps.instantRewardIssuances.create({
    id: makeId("IRW"),
    claimId: claim.id,
    participantId: claim.participantId,
    skuId,
    status: "awarded",
    createdAt: now,
  });

  await deps.auditLogs.append({
    id: makeId("AUD"),
    actorAdminUserId: actor.id,
    action: "instantReward.awarded",
    subjectType: "InstantRewardIssuance",
    subjectId: issuance.id,
    reason: null,
    createdAt: now,
  });

  return { coupon, issuance };
}

/** Cascade when leaving verified: cancel coupon, revoke issuances, no stock restore (ADR-0004/0005/0010). */
export async function withdrawVerifiedClaimOutcomes(
  claimId: string,
  deps: Pick<VerifyOutcomesDeps, "coupons" | "instantRewardIssuances">,
) {
  const coupon = await deps.coupons.findByClaimId(claimId);
  if (coupon?.status === "valid") {
    await deps.coupons.updateStatus({
      id: coupon.id,
      fromStatus: "valid",
      toStatus: "cancelled",
    });
  }
  await deps.instantRewardIssuances.revokeAllForClaim(claimId);
}
