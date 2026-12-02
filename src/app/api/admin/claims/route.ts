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

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const status = (searchParams.get("status") || "").trim();
  const merchant = (searchParams.get("merchant") || "").trim();
  const from = (searchParams.get("from") || "").trim();
  const to = (searchParams.get("to") || "").trim();
  const prisma = getPrisma();

  const and: Array<Record<string, unknown>> = [];
  if (status === "pending" || status === "verified" || status === "rejected") {
    and.push({ status });
  }
  if (merchant) {
    and.push({ merchant: { contains: merchant } });
  }
  if (from) {
    and.push({ createdAt: { gte: new Date(`${from}T00:00:00.000Z`) } });
  }
  if (to) {
    and.push({ createdAt: { lte: new Date(`${to}T23:59:59.999Z`) } });
  }
  if (q) {
    and.push({
      OR: [
        { id: { contains: q } },
        { participantId: { contains: q } },
        { merchant: { contains: q } },
        { receiptNo: { contains: q } },
      ],
    });
  }

  const rows = await prisma.claim.findMany({
    where: and.length ? { AND: and } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return Response.json({
    items: rows.map((claim) => ({
      id: claim.id,
      participantId: claim.participantId,
      status: claim.status,
      merchant: claim.merchant,
      amountSatang: claim.amountSatang,
      createdAt: claim.createdAt.toISOString(),
    })),
  });
}
