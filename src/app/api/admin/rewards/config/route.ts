import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { configureInstantWin } from "@/services/configure-instant-win";

export async function PUT(request: Request) {
  const deps = getCampaignDeps();
  const auth = await requireAdminSession(request, deps);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "configureInstantWin")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = (await request.json()) as {
    maxInstantRewardsPerParticipant?: unknown;
    noWinProbabilityPercent?: unknown;
    rightsPerVerifiedClaim?: unknown;
    skus?: unknown;
  };

  const existingSkus = await deps.instantRewardSkus.listAll();
  const skus =
    Array.isArray(body.skus) && body.skus.length > 0
      ? body.skus
      : existingSkus
          .filter((sku) => sku.active)
          .map((sku) => ({
            code: sku.code,
            nameTh: sku.nameTh,
            nameEn: sku.nameEn,
            totalStock: sku.totalStock,
            remainingStock: sku.remainingStock,
            winProbabilityPercent: sku.winProbabilityPercent,
            active: sku.active,
          }));

  const result = await configureInstantWin(
    {
      skus,
      noWinProbabilityPercent: body.noWinProbabilityPercent,
      maxInstantRewardsPerParticipant: body.maxInstantRewardsPerParticipant,
      rightsPerVerifiedClaim: body.rightsPerVerifiedClaim,
      actor: auth.adminUser,
    },
    deps,
  );

  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({
    config: result.config,
    skus: result.skus,
    message: result.message,
  });
}
