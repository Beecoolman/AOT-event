import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { participantSearchWhere } from "@/repositories/participant-search";
import { getPrisma } from "@/repositories/prisma";

const PAGE_SIZE = 200;

export async function GET(request: Request) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "viewOps")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const q = (new URL(request.url).searchParams.get("q") || "").trim();
  const prisma = getPrisma();
  const where = participantSearchWhere(q);
  const [exact, matches, total] = await Promise.all([
    q ? prisma.participant.findUnique({ where: { id: q.toUpperCase() } }) : null,
    prisma.participant.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE_SIZE }),
    prisma.participant.count({ where }),
  ]);
  // The exact Participant ID always comes first, even when more than a page matches.
  const participants = exact ? [exact, ...matches.filter((row) => row.id !== exact.id)] : matches;

  const claims = await prisma.claim.groupBy({
    by: ["participantId", "status"],
    where: { participantId: { in: participants.map((row) => row.id) } },
    _count: { _all: true },
  });
  const byParticipant = new Map<string, { claimCount: number; verifiedCount: number }>();
  for (const claim of claims) {
    const current = byParticipant.get(claim.participantId) || { claimCount: 0, verifiedCount: 0 };
    current.claimCount += claim._count._all;
    if (claim.status === "verified") current.verifiedCount += claim._count._all;
    byParticipant.set(claim.participantId, current);
  }

  return Response.json({
    total,
    exactId: exact?.id ?? null,
    items: participants.map((row) => ({
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      mobile: row.mobile,
      country: row.country,
      claimCount: byParticipant.get(row.id)?.claimCount ?? 0,
      verifiedCount: byParticipant.get(row.id)?.verifiedCount ?? 0,
    })),
  });
}
