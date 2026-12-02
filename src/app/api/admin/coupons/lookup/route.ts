import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { lookupCoupon } from "@/services/lookup-coupon";

export async function GET(request: Request) {
  const deps = getCampaignDeps();
  const auth = await requireAdminSession(request, deps);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "viewOps")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const qr = new URL(request.url).searchParams.get("qr");
  const result = await lookupCoupon(qr, deps);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ coupon: result.coupon });
}
