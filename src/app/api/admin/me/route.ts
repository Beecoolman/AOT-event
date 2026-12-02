import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";

export async function GET(request: Request) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) {
    return Response.json({ error: auth.error }, { status: auth.status });
  }

  return Response.json({
    id: auth.adminUser.id,
    email: auth.adminUser.email,
    role: auth.adminUser.role,
  });
}
