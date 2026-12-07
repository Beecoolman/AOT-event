import type { LuckyDrawCoupon, LuckyDrawCouponStatus } from "../domain/types.ts";
import type { CreateLuckyDrawCouponInput, LuckyDrawCouponRepository } from "./campaign-ops-types.ts";
import { getPrisma } from "./prisma.ts";

function mapCoupon(row: {
  id: string;
  claimId: string;
  participantId: string;
  qrReference: string;
  status: string;
  issuedAt: Date;
  createdAt: Date;
}): LuckyDrawCoupon {
  return {
    id: row.id,
    claimId: row.claimId,
    participantId: row.participantId,
    qrReference: row.qrReference,
    status: row.status as LuckyDrawCouponStatus,
    issuedAt: row.issuedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export function createPrismaLuckyDrawCouponRepository(): LuckyDrawCouponRepository {
  const prisma = getPrisma();
  return {
    async create(input: CreateLuckyDrawCouponInput) {
      const row = await prisma.luckyDrawCoupon.create({
        data: {
          id: input.id,
          claimId: input.claimId,
          participantId: input.participantId,
          qrReference: input.qrReference,
          status: input.status,
          issuedAt: input.issuedAt,
          createdAt: input.createdAt,
        },
      });
      return mapCoupon(row);
    },
    async findById(id) {
      const row = await prisma.luckyDrawCoupon.findUnique({ where: { id } });
      return row ? mapCoupon(row) : null;
    },
    async findByQrReference(qrReference) {
      const row = await prisma.luckyDrawCoupon.findUnique({ where: { qrReference } });
      return row ? mapCoupon(row) : null;
    },
    async findByClaimId(claimId) {
      const row = await prisma.luckyDrawCoupon.findUnique({ where: { claimId } });
      return row ? mapCoupon(row) : null;
    },
    async listByParticipantId(participantId) {
      const rows = await prisma.luckyDrawCoupon.findMany({
        where: { participantId },
        orderBy: { createdAt: "asc" },
      });
      return rows.map(mapCoupon);
    },
    async deleteById(id) {
      await prisma.luckyDrawCoupon.delete({ where: { id } });
    },
    async updateStatus({ id, fromStatus, toStatus }) {
      const result = await prisma.luckyDrawCoupon.updateMany({
        where: { id, status: fromStatus },
        data: { status: toStatus },
      });
      if (result.count === 0) return null;
      const row = await prisma.luckyDrawCoupon.findUnique({ where: { id } });
      return row ? mapCoupon(row) : null;
    },
  };
}
