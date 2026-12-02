import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";

export async function GET(request: Request) {
  const deps = getCampaignDeps();
  const auth = await requireAdminSession(request, deps);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "viewAuditLog")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const items = await deps.auditLogs.listAll();
  return Response.json({
    items: items
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 300),
  });
}
