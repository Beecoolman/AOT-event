import type { InstantRewardSku } from "../domain/types.ts";
import type { InstantRewardSkuRepository, UpsertInstantRewardSkuInput } from "./campaign-ops-types.ts";
import { getPrisma } from "./prisma.ts";

function mapSku(row: {
  id: string;
  code: string;
  nameTh: string;
  nameEn: string | null;
  totalStock: number;
  remainingStock: number;
  winProbabilityPercent: number;
  active: boolean;
  createdAt: Date;
}): InstantRewardSku {
  return {
    id: row.id,
    code: row.code,
    nameTh: row.nameTh,
    nameEn: row.nameEn,
    totalStock: row.totalStock,
    remainingStock: row.remainingStock,
    winProbabilityPercent: row.winProbabilityPercent,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createPrismaInstantRewardSkuRepository(): InstantRewardSkuRepository {
  const prisma = getPrisma();
  return {
    async listAll() {
      const rows = await prisma.instantRewardSku.findMany({ orderBy: { code: "asc" } });
      return rows.map(mapSku);
    },
    async findById(id) {
      const row = await prisma.instantRewardSku.findUnique({ where: { id } });
      return row ? mapSku(row) : null;
    },
    async findByCode(code) {
      const row = await prisma.instantRewardSku.findUnique({ where: { code } });
      return row ? mapSku(row) : null;
    },
    async upsertByCode(input: UpsertInstantRewardSkuInput & { idIfCreate: string }) {
      const existing = await prisma.instantRewardSku.findUnique({ where: { code: input.code } });
      if (existing) {
        const row = await prisma.instantRewardSku.update({
          where: { code: input.code },
          data: {
            nameTh: input.nameTh,
            nameEn: input.nameEn,
            totalStock: input.totalStock,
            remainingStock: input.remainingStock,
            winProbabilityPercent: input.winProbabilityPercent,
            active: input.active,
          },
        });
        return mapSku(row);
      }
      const row = await prisma.instantRewardSku.create({
        data: {
          id: input.idIfCreate,
          code: input.code,
          nameTh: input.nameTh,
          nameEn: input.nameEn,
          totalStock: input.totalStock,
          remainingStock: input.remainingStock,
          winProbabilityPercent: input.winProbabilityPercent,
          active: input.active,
        },
      });
      return mapSku(row);
    },
    async setActiveByCodesNotIn(codes, active) {
      await prisma.instantRewardSku.updateMany({
        where: { code: { notIn: codes } },
        data: { active },
      });
    },
    async tryDecrementStock(skuId) {
      const result = await prisma.instantRewardSku.updateMany({
        where: { id: skuId, remainingStock: { gt: 0 } },
        data: { remainingStock: { decrement: 1 } },
      });
      if (result.count === 0) return null;
      const row = await prisma.instantRewardSku.findUnique({ where: { id: skuId } });
      return row ? mapSku(row) : null;
    },
  };
}
