import { createPrismaAdminUserRepository } from "../repositories/admin-user-repository.ts";
import { createPrismaAuditLogRepository } from "../repositories/audit-log-repository.ts";
import { createPrismaCampaignConfigRepository } from "../repositories/campaign-config-repository.ts";
import { createPrismaClaimRepository } from "../repositories/claim-repository.ts";
import { createPrismaInstantRewardIssuanceRepository } from "../repositories/instant-reward-issuance-repository.ts";
import { createPrismaInstantRewardSkuRepository } from "../repositories/instant-reward-sku-repository.ts";
import { createPrismaLuckyDrawCouponRepository } from "../repositories/lucky-draw-coupon-repository.ts";
import { createPrismaParticipantRepository } from "../repositories/participant-repository.ts";
import { createVolumeReceiptStorage } from "../repositories/receipt-storage.ts";
import type { AdminUserRepository, AuditLogRepository } from "../repositories/admin-types.ts";
import type {
  CampaignConfigRepository,
  InstantRewardIssuanceRepository,
  InstantRewardSkuRepository,
  LuckyDrawCouponRepository,
} from "../repositories/campaign-ops-types.ts";
import type { ClaimRepository, ParticipantRepository, ReceiptStorage } from "../repositories/types.ts";

export type CampaignDeps = {
  participants: ParticipantRepository;
  claims: ClaimRepository;
  receipts: ReceiptStorage;
  adminUsers: AdminUserRepository;
  auditLogs: AuditLogRepository;
  coupons: LuckyDrawCouponRepository;
  instantRewardSkus: InstantRewardSkuRepository;
  instantRewardIssuances: InstantRewardIssuanceRepository;
  campaignConfig: CampaignConfigRepository;
};

export function getCampaignDeps(): CampaignDeps {
  let receipts: ReceiptStorage | undefined;
  return {
    participants: createPrismaParticipantRepository(),
    claims: createPrismaClaimRepository(),
    adminUsers: createPrismaAdminUserRepository(),
    auditLogs: createPrismaAuditLogRepository(),
    coupons: createPrismaLuckyDrawCouponRepository(),
    instantRewardSkus: createPrismaInstantRewardSkuRepository(),
    instantRewardIssuances: createPrismaInstantRewardIssuanceRepository(),
    campaignConfig: createPrismaCampaignConfigRepository(),
    get receipts() {
      if (!receipts) receipts = createVolumeReceiptStorage();
      return receipts;
    },
  };
}
