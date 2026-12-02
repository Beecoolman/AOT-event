import { can } from "@/domain/admin";
import { text } from "@/domain/campaign";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { reverseClaimStatus } from "@/services/reverse-claim-status";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const deps = getCampaignDeps();
  const auth = await requireAdminSession(request, deps);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "reverseClaimStatus")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: unknown; reason?: unknown };
  const status = body.status === "verified" || body.status === "rejected" ? body.status : null;
  const reason = text(body.reason, 500);
  if (!status || !reason) {
    return Response.json({ error: "Provide status and reason." }, { status: 400 });
  }

  const result = await reverseClaimStatus(
    { claimId: id, status, reason, actor: auth.adminUser },
    deps,
  );
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ claim: result.claim, message: result.message });
}
