import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { getPrisma } from "@/repositories/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const deps = getCampaignDeps();
  const auth = await requireAdminSession(request, deps);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "viewOps")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const prisma = getPrisma();
  const claim = await prisma.claim.findUnique({ where: { id } });
  if (!claim) return Response.json({ error: "Claim was not found." }, { status: 404 });
  if (!claim.receiptObjectKey) {
    return Response.json({ error: "Receipt image was not found." }, { status: 404 });
  }

  const receipt = await deps.receipts.getReceipt({ objectKey: claim.receiptObjectKey });
  if (!receipt) {
    return Response.json({ error: "Receipt image was not found." }, { status: 404 });
  }

  return new Response(Buffer.from(receipt.body), {
    headers: {
      "content-type": receipt.contentType,
      "cache-control": "private, max-age=60",
    },
  });
}
