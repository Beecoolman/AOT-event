import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { markRewardRedeemed } from "@/services/mark-reward-redeemed";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const deps = getCampaignDeps();
  const auth = await requireAdminSession(request, deps);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "markRewardRedeemed")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const result = await markRewardRedeemed({ issuanceId: id, actor: auth.adminUser }, deps);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ issuance: result.issuance, message: result.message });
}
