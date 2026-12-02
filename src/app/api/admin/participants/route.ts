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
  const participants = await prisma.participant.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const claims = await prisma.claim.findMany({ select: { participantId: true, status: true } });
  const byParticipant = new Map<string, { claimCount: number; verifiedCount: number }>();
  for (const claim of claims) {
    const current = byParticipant.get(claim.participantId) || { claimCount: 0, verifiedCount: 0 };
    current.claimCount += 1;
    if (claim.status === "verified") current.verifiedCount += 1;
    byParticipant.set(claim.participantId, current);
  }

  const items = participants
    .map((row) => {
      const stats = byParticipant.get(row.id) || { claimCount: 0, verifiedCount: 0 };
      return {
        id: row.id,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        mobile: row.mobile,
        claimCount: stats.claimCount,
        verifiedCount: stats.verifiedCount,
      };
    })
    .filter((row) => {
      if (!q) return true;
      const hay = `${row.id} ${row.firstName} ${row.lastName} ${row.email} ${row.mobile}`.toLowerCase();
      return hay.includes(q);
    });

  return Response.json({ items });
}
