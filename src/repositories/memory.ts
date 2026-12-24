import type {
  CampaignConfig,
  Claim,
  InstantRewardIssuance,
  InstantRewardSku,
  LuckyDrawCoupon,
  Participant,
} from "../domain/types.ts";
import { formatParticipantId } from "../domain/participant-id.ts";
import type {
  AdminUserRecord,
  AdminUserRepository,
  AuditLogRepository,
  CreateAdminUserInput,
  CreateAuditLogInput,
} from "./admin-types.ts";
import type {
  CampaignConfigRepository,
  CreateInstantRewardIssuanceInput,
  CreateInstantRewardSkuInput,
  CreateLuckyDrawCouponInput,
  InstantRewardIssuanceRepository,
  InstantRewardIssuanceWithSku,
  InstantRewardSkuRepository,
  LuckyDrawCouponRepository,
  UpdateCampaignConfigInput,
  UpsertInstantRewardSkuInput,
} from "./campaign-ops-types.ts";
import type {
  ClaimRepository,
  CreateClaimInput,
  CreateParticipantInput,
  ParticipantRepository,
  ReceiptStorage,
} from "./types.ts";

const DEFAULT_CAMPAIGN_CONFIG_ID = "CAMPAIGN";

function receiptExtension(contentType: string) {
  if (contentType === "image/png") return "png";
  if (contentType === "image/webp") return "webp";
  return "jpg";
}

function serializeParticipant(row: CreateParticipantInput & { id: string }): Participant {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    mobile: row.mobile,
    country: row.country,
    language: row.language,
    consentedAt: row.consentedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

function serializeClaim(
  row: CreateClaimInput & {
    status: Claim["status"];
    rightsAwarded: number;
    rejectionReason?: string | null;
    reviewedAt?: Date | null;
  },
): Claim {
  return {
    id: row.id,
    participantId: row.participantId,
    merchant: row.merchant,
    receiptNo: row.receiptNo,
    purchaseDate: row.purchaseDate,
    amountSatang: row.amountSatang,
    receiptContentType: row.receiptContentType,
    receiptObjectKey: row.receiptObjectKey,
    status: row.status,
    rightsAwarded: row.rightsAwarded,
    rejectionReason: row.rejectionReason ?? null,
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createMemoryParticipantRepository(
  seed: Participant[] = [],
): ParticipantRepository {
  const byId = new Map(seed.map((row) => [row.id, row]));
  const byEmail = new Map(seed.map((row) => [row.email, row]));
  const byMobile = new Map(seed.map((row) => [row.mobile, row]));
  let lastNumber = 0;

  return {
    async findByEmail(email) {
      return byEmail.get(email) ?? null;
    },
    async findByMobile(mobile) {
      return byMobile.get(mobile) ?? null;
    },
    async findById(id) {
      return byId.get(id) ?? null;
    },
    async create(input) {
      const participant = serializeParticipant({ ...input, id: formatParticipantId(++lastNumber) });
      byId.set(participant.id, participant);
      byEmail.set(participant.email, participant);
      byMobile.set(participant.mobile, participant);
      return participant;
    },
  };
}

export function createMemoryClaimRepository(
  seed: Claim[] = [],
  auditEntries: CreateAuditLogInput[] = [],
): ClaimRepository {
  const byId = new Map(seed.map((row) => [row.id, { ...row }]));

  return {
    async create(input) {
      const claim = serializeClaim(input);
      byId.set(claim.id, claim);
      return claim;
    },
    async findById(id) {
      return byId.get(id) ?? null;
    },
    async findByReceiptIdentity({ merchant, receiptNo, purchaseDate }) {
      for (const claim of byId.values()) {
        if (
          claim.merchant === merchant &&
          claim.receiptNo === receiptNo &&
          claim.purchaseDate === purchaseDate
        ) {
          return claim;
        }
      }
      return null;
    },
    async listByParticipantId(participantId) {
      return [...byId.values()].filter((claim) => claim.participantId === participantId);
    },
    async setReceiptObjectKey({ id, receiptObjectKey }) {
      const current = byId.get(id);
      if (!current) throw new Error(`Claim not found: ${id}`);
      const next = { ...current, receiptObjectKey };
      byId.set(id, next);
      return next;
    },
    async deleteById(id) {
      byId.delete(id);
    },
    async reviewWithAudit({ id, status, rightsAwarded, rejectionReason, reviewedAt, audit }) {
      const current = byId.get(id);
      if (!current || current.status !== "pending") return null;
      const previous = { ...current };
      const next = {
        ...current,
        status,
        rightsAwarded,
        rejectionReason,
        reviewedAt: reviewedAt.toISOString(),
      };
      byId.set(id, next);
      try {
        auditEntries.push(audit);
      } catch (error) {
        byId.set(id, previous);
        throw error;
      }
      return next;
    },
    async reverseWithAudit({
      id,
      fromStatus,
      toStatus,
      rightsAwarded,
      rejectionReason,
      reviewedAt,
      audit,
    }) {
      const current = byId.get(id);
      if (!current || current.status !== fromStatus) return null;
      if (fromStatus === toStatus) return null;
      const previous = { ...current };
      const next = {
        ...current,
        status: toStatus,
        rightsAwarded,
        rejectionReason,
        reviewedAt: reviewedAt.toISOString(),
      };
      byId.set(id, next);
      try {
        auditEntries.push(audit);
      } catch (error) {
        byId.set(id, previous);
        throw error;
      }
      return next;
    },
  };
}

function serializeCoupon(row: CreateLuckyDrawCouponInput): LuckyDrawCoupon {
  return {
    id: row.id,
    claimId: row.claimId,
    participantId: row.participantId,
    qrReference: row.qrReference,
    status: row.status,
    issuedAt: row.issuedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export function createMemoryLuckyDrawCouponRepository(
  seed: LuckyDrawCoupon[] = [],
): LuckyDrawCouponRepository {
  const byId = new Map(seed.map((row) => [row.id, { ...row }]));

  return {
    async create(input) {
      const coupon = serializeCoupon(input);
      byId.set(coupon.id, coupon);
      return coupon;
    },
    async findById(id) {
      return byId.get(id) ?? null;
    },
    async findByQrReference(qrReference) {
      for (const row of byId.values()) {
        if (row.qrReference === qrReference) return row;
      }
      return null;
    },
    async findByClaimId(claimId) {
      for (const row of byId.values()) {
        if (row.claimId === claimId) return row;
      }
      return null;
    },
    async listByParticipantId(participantId) {
      return [...byId.values()].filter((row) => row.participantId === participantId);
    },
    async deleteById(id) {
      byId.delete(id);
    },
    async updateStatus({ id, fromStatus, toStatus }) {
      const current = byId.get(id);
      if (!current || current.status !== fromStatus) return null;
      const next = { ...current, status: toStatus };
      byId.set(id, next);
      return next;
    },
  };
}

function serializeSku(
  row: CreateInstantRewardSkuInput | (UpsertInstantRewardSkuInput & { id: string; createdAt: string }),
): InstantRewardSku {
  return {
    id: row.id,
    code: row.code,
    nameTh: row.nameTh,
    nameEn: row.nameEn,
    totalStock: row.totalStock,
    remainingStock: row.remainingStock,
    winProbabilityPercent: row.winProbabilityPercent,
    active: row.active,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString(),
  };
}

export function createMemoryInstantRewardSkuRepository(
  seed: InstantRewardSku[] = [],
): InstantRewardSkuRepository & { skus: Map<string, InstantRewardSku> } {
  const byId = new Map(seed.map((row) => [row.id, { ...row }]));
  const byCode = new Map(seed.map((row) => [row.code, row.id]));

  return {
    skus: byId,
    async listAll() {
      return [...byId.values()];
    },
    async findById(id) {
      return byId.get(id) ?? null;
    },
    async findByCode(code) {
      const id = byCode.get(code);
      return id ? (byId.get(id) ?? null) : null;
    },
    async upsertByCode(input) {
      const existingId = byCode.get(input.code);
      if (existingId) {
        const current = byId.get(existingId)!;
        const next = serializeSku({
          ...current,
          ...input,
          id: existingId,
          createdAt: current.createdAt,
        });
        byId.set(existingId, next);
        return next;
      }
      const created = serializeSku({
        id: input.idIfCreate,
        code: input.code,
        nameTh: input.nameTh,
        nameEn: input.nameEn,
        totalStock: input.totalStock,
        remainingStock: input.remainingStock,
        winProbabilityPercent: input.winProbabilityPercent,
        active: input.active,
        createdAt: new Date(),
      });
      byId.set(created.id, created);
      byCode.set(created.code, created.id);
      return created;
    },
    async setActiveByCodesNotIn(codes, active) {
      const keep = new Set(codes);
      for (const row of byId.values()) {
        if (!keep.has(row.code) && row.active !== active) {
          byId.set(row.id, { ...row, active });
        }
      }
    },
    async tryDecrementStock(skuId) {
      const current = byId.get(skuId);
      if (!current || current.remainingStock <= 0) return null;
      const next = { ...current, remainingStock: current.remainingStock - 1 };
      byId.set(skuId, next);
      return next;
    },
  };
}

function serializeIssuance(row: CreateInstantRewardIssuanceInput): InstantRewardIssuance {
  return {
    id: row.id,
    claimId: row.claimId,
    participantId: row.participantId,
    skuId: row.skuId,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createMemoryInstantRewardIssuanceRepository(
  seed: InstantRewardIssuance[] = [],
  skus: InstantRewardSkuRepository,
): InstantRewardIssuanceRepository {
  const byId = new Map(seed.map((row) => [row.id, { ...row }]));

  async function withSku(row: InstantRewardIssuance): Promise<InstantRewardIssuanceWithSku | null> {
    const sku = await skus.findById(row.skuId);
    if (!sku) return null;
    return { ...row, skuCode: sku.code, skuNameTh: sku.nameTh };
  }

  return {
    async create(input) {
      const issuance = serializeIssuance(input);
      byId.set(issuance.id, issuance);
      return issuance;
    },
    async findById(id) {
      return byId.get(id) ?? null;
    },
    async findByIdWithSku(id) {
      const row = byId.get(id);
      return row ? withSku(row) : null;
    },
    async listByParticipantId(participantId) {
      return [...byId.values()].filter((row) => row.participantId === participantId);
    },
    async listByParticipantIdWithSku(participantId) {
      const rows = [...byId.values()].filter((row) => row.participantId === participantId);
      const out: InstantRewardIssuanceWithSku[] = [];
      for (const row of rows) {
        const view = await withSku(row);
        if (view) out.push(view);
      }
      return out;
    },
    async listByClaimId(claimId) {
      return [...byId.values()].filter((row) => row.claimId === claimId);
    },
    async countNonRevokedByParticipantId(participantId) {
      return [...byId.values()].filter(
        (row) => row.participantId === participantId && row.status !== "revoked",
      ).length;
    },
    async updateStatus({ id, fromStatus, toStatus }) {
      const current = byId.get(id);
      if (!current || current.status !== fromStatus) return null;
      const next = { ...current, status: toStatus };
      byId.set(id, next);
      return next;
    },
    async revokeAllForClaim(claimId) {
      let count = 0;
      for (const [id, row] of byId) {
        if (row.claimId === claimId && row.status !== "revoked") {
          byId.set(id, { ...row, status: "revoked" });
          count += 1;
        }
      }
      return count;
    },
  };
}

export function createMemoryCampaignConfigRepository(
  seed: CampaignConfig | null = null,
): CampaignConfigRepository & { config: CampaignConfig | null } {
  let config: CampaignConfig | null = seed ? { ...seed } : null;

  return {
    get config() {
      return config;
    },
    async getOrCreateDefault() {
      if (!config) {
        config = {
          id: DEFAULT_CAMPAIGN_CONFIG_ID,
          rightsPerVerifiedClaim: 1,
          maxInstantRewardsPerParticipant: 1,
          noWinProbabilityPercent: 100,
          updatedAt: new Date().toISOString(),
        };
      }
      return { ...config };
    },
    async update(input: UpdateCampaignConfigInput) {
      const current = await this.getOrCreateDefault();
      config = {
        ...current,
        rightsPerVerifiedClaim: input.rightsPerVerifiedClaim ?? current.rightsPerVerifiedClaim,
        maxInstantRewardsPerParticipant: input.maxInstantRewardsPerParticipant,
        noWinProbabilityPercent: input.noWinProbabilityPercent,
        updatedAt: new Date().toISOString(),
      };
      return { ...config };
    },
  };
}

export function createMemoryReceiptStorage(): ReceiptStorage & {
  objects: Map<string, Uint8Array>;
  contentTypes: Map<string, string>;
} {
  const objects = new Map<string, Uint8Array>();
  const contentTypes = new Map<string, string>();
  return {
    objects,
    contentTypes,
    async putReceipt({ claimId, contentType, body }) {
      const objectKey = `receipts/${claimId}.${receiptExtension(contentType)}`;
      objects.set(objectKey, body);
      contentTypes.set(objectKey, contentType);
      return { objectKey };
    },
    async getReceipt({ objectKey }) {
      const body = objects.get(objectKey);
      if (!body) return null;
      return { body, contentType: contentTypes.get(objectKey) || "image/jpeg" };
    },
  };
}

export function createMemoryAdminUserRepository(seed: AdminUserRecord[] = []): AdminUserRepository {
  const byId = new Map(seed.map((row) => [row.id, { ...row }]));
  const byEmail = new Map(seed.map((row) => [row.email, { ...row }]));

  return {
    async count() {
      return byId.size;
    },
    async findByEmail(email) {
      return byEmail.get(email) ?? null;
    },
    async findById(id) {
      return byId.get(id) ?? null;
    },
    async create(input: CreateAdminUserInput) {
      const row: AdminUserRecord = {
        id: input.id,
        email: input.email,
        passwordHash: input.passwordHash,
        role: input.role,
        createdAt: input.createdAt.toISOString(),
      };
      byId.set(row.id, row);
      byEmail.set(row.email, row);
      return row;
    },
  };
}

export function createMemoryAuditLogRepository(
  entries: CreateAuditLogInput[] = [],
): AuditLogRepository & {
  entries: CreateAuditLogInput[];
} {
  return {
    entries,
    async append(input) {
      entries.push(input);
    },
    async listAll() {
      return entries.map((row) => ({
        id: row.id,
        actorAdminUserId: row.actorAdminUserId,
        action: row.action,
        subjectType: row.subjectType,
        subjectId: row.subjectId,
        reason: row.reason,
        createdAt: row.createdAt.toISOString(),
      }));
    },
  };
}
