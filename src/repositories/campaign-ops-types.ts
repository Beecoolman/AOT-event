import type {
  CampaignConfig,
  InstantRewardIssuance,
  InstantRewardIssuanceStatus,
  InstantRewardSku,
  LuckyDrawCoupon,
  LuckyDrawCouponStatus,
} from "../domain/types.ts";

export type CreateLuckyDrawCouponInput = {
  id: string;
  claimId: string;
  participantId: string;
  qrReference: string;
  status: "valid";
  issuedAt: Date;
  createdAt: Date;
};

export interface LuckyDrawCouponRepository {
  create(input: CreateLuckyDrawCouponInput): Promise<LuckyDrawCoupon>;
  findById(id: string): Promise<LuckyDrawCoupon | null>;
  findByQrReference(qrReference: string): Promise<LuckyDrawCoupon | null>;
  findByClaimId(claimId: string): Promise<LuckyDrawCoupon | null>;
  listByParticipantId(participantId: string): Promise<LuckyDrawCoupon[]>;
  deleteById(id: string): Promise<void>;
  updateStatus(input: {
    id: string;
    fromStatus: LuckyDrawCouponStatus;
    toStatus: LuckyDrawCouponStatus;
  }): Promise<LuckyDrawCoupon | null>;
}

export type CreateInstantRewardSkuInput = {
  id: string;
  code: string;
  nameTh: string;
  nameEn: string | null;
  totalStock: number;
  remainingStock: number;
  winProbabilityPercent: number;
  active: boolean;
  createdAt: Date;
};

export type UpsertInstantRewardSkuInput = {
  code: string;
  nameTh: string;
  nameEn: string | null;
  totalStock: number;
  remainingStock: number;
  winProbabilityPercent: number;
  active: boolean;
};

export interface InstantRewardSkuRepository {
  listAll(): Promise<InstantRewardSku[]>;
  findById(id: string): Promise<InstantRewardSku | null>;
  findByCode(code: string): Promise<InstantRewardSku | null>;
  upsertByCode(input: UpsertInstantRewardSkuInput & { idIfCreate: string }): Promise<InstantRewardSku>;
  setActiveByCodesNotIn(codes: string[], active: boolean): Promise<void>;
  /** Atomically decrement remainingStock by 1 if remainingStock > 0. Returns updated SKU or null. */
  tryDecrementStock(skuId: string): Promise<InstantRewardSku | null>;
}

export type CreateInstantRewardIssuanceInput = {
  id: string;
  claimId: string;
  participantId: string;
  skuId: string;
  status: "awarded";
  createdAt: Date;
};

export type InstantRewardIssuanceWithSku = InstantRewardIssuance & {
  skuCode: string;
  skuNameTh: string;
};

export interface InstantRewardIssuanceRepository {
  create(input: CreateInstantRewardIssuanceInput): Promise<InstantRewardIssuance>;
  findById(id: string): Promise<InstantRewardIssuance | null>;
  findByIdWithSku(id: string): Promise<InstantRewardIssuanceWithSku | null>;
  listByParticipantId(participantId: string): Promise<InstantRewardIssuance[]>;
  listByParticipantIdWithSku(participantId: string): Promise<InstantRewardIssuanceWithSku[]>;
  listByClaimId(claimId: string): Promise<InstantRewardIssuance[]>;
  countNonRevokedByParticipantId(participantId: string): Promise<number>;
  updateStatus(input: {
    id: string;
    fromStatus: InstantRewardIssuanceStatus;
    toStatus: InstantRewardIssuanceStatus;
  }): Promise<InstantRewardIssuance | null>;
  revokeAllForClaim(claimId: string): Promise<number>;
}

export type UpdateCampaignConfigInput = {
  rightsPerVerifiedClaim?: number;
  maxInstantRewardsPerParticipant: number;
  noWinProbabilityPercent: number;
};

export interface CampaignConfigRepository {
  getOrCreateDefault(): Promise<CampaignConfig>;
  update(input: UpdateCampaignConfigInput): Promise<CampaignConfig>;
}
