import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { getPrisma } from "@/repositories/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) {
    return Response.json({ error: auth.error }, { status: auth.status });
  }
  if (!can(auth.adminUser.role, "viewOps")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const prisma = getPrisma();
  const claim = await prisma.claim.findUnique({ where: { id } });
  if (!claim) {
    return Response.json({ error: "Claim was not found." }, { status: 404 });
  }

  const participant = await prisma.participant.findUnique({ where: { id: claim.participantId } });

  return Response.json({
    id: claim.id,
    participantId: claim.participantId,
    merchant: claim.merchant,
    receiptNo: claim.receiptNo,
    purchaseDate: claim.purchaseDate,
    amountSatang: claim.amountSatang,
    status: claim.status,
    rightsAwarded: claim.rightsAwarded,
    rejectionReason: claim.rejectionReason,
    reviewedAt: claim.reviewedAt?.toISOString() ?? null,
    createdAt: claim.createdAt.toISOString(),
    receiptUrl: claim.receiptObjectKey ? `/api/admin/claims/${encodeURIComponent(claim.id)}/receipt` : null,
    participant: participant
      ? {
          id: participant.id,
          firstName: participant.firstName,
          lastName: participant.lastName,
          email: participant.email,
          mobile: participant.mobile,
        }
      : null,
  });
}
