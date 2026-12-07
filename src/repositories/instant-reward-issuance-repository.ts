import type { InstantRewardIssuance, InstantRewardIssuanceStatus } from "../domain/types.ts";
import type {
  CreateInstantRewardIssuanceInput,
  InstantRewardIssuanceRepository,
  InstantRewardIssuanceWithSku,
} from "./campaign-ops-types.ts";
import { getPrisma } from "./prisma.ts";

function mapIssuance(row: {
  id: string;
  claimId: string;
  participantId: string;
  skuId: string;
  status: string;
  createdAt: Date;
}): InstantRewardIssuance {
  return {
    id: row.id,
    claimId: row.claimId,
    participantId: row.participantId,
    skuId: row.skuId,
    status: row.status as InstantRewardIssuanceStatus,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapIssuanceWithSku(row: {
  id: string;
  claimId: string;
  participantId: string;
  skuId: string;
  status: string;
  createdAt: Date;
  sku: { code: string; nameTh: string };
}): InstantRewardIssuanceWithSku {
  return {
    ...mapIssuance(row),
    skuCode: row.sku.code,
    skuNameTh: row.sku.nameTh,
  };
}

export function createPrismaInstantRewardIssuanceRepository(): InstantRewardIssuanceRepository {
  const prisma = getPrisma();
  return {
    async create(input: CreateInstantRewardIssuanceInput) {
      const row = await prisma.instantRewardIssuance.create({
        data: {
          id: input.id,
          claimId: input.claimId,
          participantId: input.participantId,
          skuId: input.skuId,
          status: input.status,
          createdAt: input.createdAt,
        },
      });
      return mapIssuance(row);
    },
    async findById(id) {
      const row = await prisma.instantRewardIssuance.findUnique({ where: { id } });
      return row ? mapIssuance(row) : null;
    },
    async findByIdWithSku(id) {
      const row = await prisma.instantRewardIssuance.findUnique({
        where: { id },
        include: { sku: { select: { code: true, nameTh: true } } },
      });
      return row ? mapIssuanceWithSku(row) : null;
    },
    async listByParticipantId(participantId) {
      const rows = await prisma.instantRewardIssuance.findMany({
        where: { participantId },
        orderBy: { createdAt: "asc" },
      });
      return rows.map(mapIssuance);
    },
    async listByParticipantIdWithSku(participantId) {
      const rows = await prisma.instantRewardIssuance.findMany({
        where: { participantId },
        orderBy: { createdAt: "asc" },
        include: { sku: { select: { code: true, nameTh: true } } },
      });
      return rows.map(mapIssuanceWithSku);
    },
    async listByClaimId(claimId) {
      const rows = await prisma.instantRewardIssuance.findMany({
        where: { claimId },
        orderBy: { createdAt: "asc" },
      });
      return rows.map(mapIssuance);
    },
    async countNonRevokedByParticipantId(participantId) {
      return prisma.instantRewardIssuance.count({
        where: { participantId, status: { not: "revoked" } },
      });
    },
    async updateStatus({ id, fromStatus, toStatus }) {
      const result = await prisma.instantRewardIssuance.updateMany({
        where: { id, status: fromStatus },
        data: { status: toStatus },
      });
      if (result.count === 0) return null;
      const row = await prisma.instantRewardIssuance.findUnique({ where: { id } });
      return row ? mapIssuance(row) : null;
    },
    async revokeAllForClaim(claimId) {
      const result = await prisma.instantRewardIssuance.updateMany({
        where: { claimId, status: { not: "revoked" } },
        data: { status: "revoked" },
      });
      return result.count;
    },
  };
}
