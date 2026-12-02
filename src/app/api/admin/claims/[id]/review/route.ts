import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { reviewClaim } from "@/services/review-claim";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const deps = getCampaignDeps();
    const auth = await requireAdminSession(request, deps);
    if (!auth.ok) {
      return Response.json({ error: auth.error }, { status: auth.status });
    }

    if (!can(auth.adminUser.role, "reviewClaims")) {
      return Response.json(
        { error: "You do not have permission to review claims." },
        { status: 403 },
      );
    }

    const { id } = await context.params;
    const body = (await request.json()) as { status?: unknown; reason?: unknown };
    const result = await reviewClaim(
      {
        claimId: id,
        status: body.status,
        reason: body.reason,
        actor: auth.adminUser,
      },
      deps,
    );

    if (!result.ok) {
      return Response.json({ error: result.error }, { status: result.status });
    }

    return Response.json({
      claimId: result.claim.id,
      status: result.claim.status,
      rightsAwarded: result.claim.rightsAwarded,
      rejectionReason: result.claim.rejectionReason,
      message: result.message,
    });
  } catch (error) {
    console.error("admin review error", error);
    return Response.json({ error: "Claim review is temporarily unavailable." }, { status: 500 });
  }
}
