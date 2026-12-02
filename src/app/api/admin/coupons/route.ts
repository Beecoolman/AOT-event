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

  const q = (new URL(request.url).searchParams.get("q") || "").trim().toLowerCase();
  const prisma = getPrisma();
  const rows = await prisma.luckyDrawCoupon.findMany({ orderBy: { issuedAt: "desc" }, take: 200 });

  const items = rows
    .map((row) => ({
      id: row.id,
      qrReference: row.qrReference,
      participantId: row.participantId,
      claimId: row.claimId,
      status: row.status,
      issuedAt: row.issuedAt.toISOString(),
    }))
    .filter((row) => {
      if (!q) return true;
      const hay = `${row.id} ${row.qrReference} ${row.participantId} ${row.claimId}`.toLowerCase();
      return hay.includes(q);
    });

  return Response.json({ items });
}
