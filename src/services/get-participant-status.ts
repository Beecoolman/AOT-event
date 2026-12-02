import { text, toParticipantStatus } from "../domain/campaign.ts";
import type { ParticipantStatus } from "../domain/types.ts";
import type {
  InstantRewardIssuanceRepository,
  LuckyDrawCouponRepository,
} from "../repositories/campaign-ops-types.ts";
import type { ClaimRepository, ParticipantRepository } from "../repositories/types.ts";

export type GetParticipantStatusResult = ParticipantStatus | { error: string; status: number };

export async function getParticipantStatus(
  participantIdRaw: unknown,
  deps: {
    participants: ParticipantRepository;
    claims: ClaimRepository;
    coupons: LuckyDrawCouponRepository;
    instantRewardIssuances: InstantRewardIssuanceRepository;
  },
): Promise<GetParticipantStatusResult> {
  const participantId = text(participantIdRaw, 40).toUpperCase();
  if (!participantId) {
    return { error: "Participant ID is required.", status: 400 };
  }

  const participant = await deps.participants.findById(participantId);
  if (!participant) {
    return { error: "Participant ID was not found.", status: 404 };
  }

  const claims = await deps.claims.listByParticipantId(participantId);
  const couponRows = await deps.coupons.listByParticipantId(participantId);
  const rewardRows = await deps.instantRewardIssuances.listByParticipantIdWithSku(participantId);

  return toParticipantStatus(participantId, claims, {
    coupons: couponRows.map((row) => ({
      id: row.id,
      status: row.status,
      qrReference: row.qrReference,
      claimId: row.claimId,
    })),
    instantRewards: rewardRows.map((row) => ({
      id: row.id,
      skuId: row.skuId,
      skuCode: row.skuCode,
      skuNameTh: row.skuNameTh,
      status: row.status,
      claimId: row.claimId,
    })),
  });
}
