import type { Claim, ClaimStatus } from "../domain/types.ts";
import { getPrisma } from "./prisma.ts";
import type { ClaimRepository, CreateClaimInput } from "./types.ts";

function mapClaim(row: {
  id: string;
  participantId: string;
  merchant: string;
  receiptNo: string;
  purchaseDate: string;
  amountSatang: number;
  receiptContentType: string | null;
  receiptObjectKey: string | null;
  status: string;
  rightsAwarded: number;
  rejectionReason: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
}): Claim {
  return {
    id: row.id,
    participantId: row.participantId,
    merchant: row.merchant,
    receiptNo: row.receiptNo,
    purchaseDate: row.purchaseDate,
    amountSatang: row.amountSatang,
    receiptContentType: row.receiptContentType,
    receiptObjectKey: row.receiptObjectKey,
    status: row.status as ClaimStatus,
    rightsAwarded: row.rightsAwarded,
    rejectionReason: row.rejectionReason,
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createPrismaClaimRepository(): ClaimRepository {
  const prisma = getPrisma();
  return {
    async create(input: CreateClaimInput) {
      const row = await prisma.claim.create({
        data: {
          id: input.id,
          participantId: input.participantId,
          merchant: input.merchant,
          receiptNo: input.receiptNo,
          purchaseDate: input.purchaseDate,
          amountSatang: input.amountSatang,
          receiptContentType: input.receiptContentType,
          receiptObjectKey: input.receiptObjectKey,
          status: input.status,
          rightsAwarded: input.rightsAwarded,
          rejectionReason: input.rejectionReason,
          reviewedAt: null,
          createdAt: input.createdAt,
        },
      });
      return mapClaim(row);
    },
    async findById(id) {
      const row = await prisma.claim.findUnique({ where: { id } });
      return row ? mapClaim(row) : null;
    },
    async findByReceiptIdentity({ merchant, receiptNo, purchaseDate }) {
      const row = await prisma.claim.findUnique({
        where: {
          merchant_receiptNo_purchaseDate: { merchant, receiptNo, purchaseDate },
        },
      });
      return row ? mapClaim(row) : null;
    },
    async listByParticipantId(participantId) {
      const rows = await prisma.claim.findMany({
        where: { participantId },
        orderBy: { createdAt: "asc" },
      });
      return rows.map(mapClaim);
    },
    async setReceiptObjectKey({ id, receiptObjectKey }) {
      const row = await prisma.claim.update({
        where: { id },
        data: { receiptObjectKey },
      });
      return mapClaim(row);
    },
    async deleteById(id) {
      await prisma.claim.delete({ where: { id } });
    },
    async reviewWithAudit({ id, status, rightsAwarded, rejectionReason, reviewedAt, audit }) {
      return prisma.$transaction(async (tx) => {
        const result = await tx.claim.updateMany({
          where: { id, status: "pending" },
          data: {
            status,
            rightsAwarded,
            rejectionReason,
            reviewedAt,
          },
        });
        if (result.count === 0) return null;
        await tx.auditLog.create({
          data: {
            id: audit.id,
            actorAdminUserId: audit.actorAdminUserId,
            action: audit.action,
            subjectType: audit.subjectType,
            subjectId: audit.subjectId,
            reason: audit.reason,
            createdAt: audit.createdAt,
          },
        });
        const row = await tx.claim.findUnique({ where: { id } });
        return row ? mapClaim(row) : null;
      });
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
      return prisma.$transaction(async (tx) => {
        const result = await tx.claim.updateMany({
          where: { id, status: fromStatus },
          data: {
            status: toStatus,
            rightsAwarded,
            rejectionReason,
            reviewedAt,
          },
        });
        if (result.count === 0) return null;
        await tx.auditLog.create({
          data: {
            id: audit.id,
            actorAdminUserId: audit.actorAdminUserId,
            action: audit.action,
            subjectType: audit.subjectType,
            subjectId: audit.subjectId,
            reason: audit.reason,
            createdAt: audit.createdAt,
          },
        });
        const row = await tx.claim.findUnique({ where: { id } });
        return row ? mapClaim(row) : null;
      });
    },
  };
}
