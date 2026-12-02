import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { getPrisma } from "@/repositories/prisma";

export async function GET(request: Request) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "viewOps")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const prisma = getPrisma();
  const [issuances, stock, cfg] = await Promise.all([
    prisma.instantRewardIssuance.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { sku: { select: { code: true, nameTh: true } } },
    }),
    prisma.instantRewardSku.findMany({
      where: { active: true },
      orderBy: { code: "asc" },
      select: {
        code: true,
        nameTh: true,
        remainingStock: true,
        totalStock: true,
        winProbabilityPercent: true,
      },
    }),
    prisma.campaignConfig.findUnique({ where: { id: "default" } }),
  ]);

  const config = cfg
    ? {
        maxInstantRewardsPerParticipant: cfg.maxInstantRewardsPerParticipant,
        noWinProbabilityPercent: cfg.noWinProbabilityPercent,
        rightsPerVerifiedClaim: cfg.rightsPerVerifiedClaim,
      }
    : {
        maxInstantRewardsPerParticipant: 1,
        noWinProbabilityPercent: 100,
        rightsPerVerifiedClaim: 1,
      };

  return Response.json({
    issuances: issuances.map((row) => ({
      id: row.id,
      skuCode: row.sku.code,
      skuNameTh: row.sku.nameTh,
      participantId: row.participantId,
      claimId: row.claimId,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    })),
    stock,
    config,
  });
}
