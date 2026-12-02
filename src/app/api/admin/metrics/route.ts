import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { getPrisma } from "@/repositories/prisma";

export async function GET(request: Request) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) {
    return Response.json({ error: auth.error }, { status: auth.status });
  }
  if (!can(auth.adminUser.role, "viewOps")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const prisma = getPrisma();
  const [participantCount, pending, verified, rejected, couponCount, instantRewardsIssued, skus] =
    await Promise.all([
      prisma.participant.count(),
      prisma.claim.count({ where: { status: "pending" } }),
      prisma.claim.count({ where: { status: "verified" } }),
      prisma.claim.count({ where: { status: "rejected" } }),
      prisma.luckyDrawCoupon.count(),
      prisma.instantRewardIssuance.count({ where: { status: { in: ["awarded", "redeemed"] } } }),
      prisma.instantRewardSku.findMany({ where: { active: true }, orderBy: { code: "asc" } }),
    ]);

  return Response.json({
    participantCount,
    claims: {
      pending,
      verified,
      rejected,
      total: pending + verified + rejected,
    },
    couponCount,
    instantRewardsIssued,
    stockBySku: skus.map((sku) => ({
      code: sku.code,
      nameTh: sku.nameTh,
      remainingStock: sku.remainingStock,
    })),
  });
}
