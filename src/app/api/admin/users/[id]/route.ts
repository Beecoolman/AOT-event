import { can } from "@/domain/admin";
import type { AdminRole } from "@/domain/types";
import { makeId } from "@/domain/campaign";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { getPrisma } from "@/repositories/prisma";

type RouteContext = { params: Promise<{ id: string }> };

function parseRole(value: unknown): AdminRole | null {
  return value === "Admin" || value === "Staff" || value === "Viewer" ? value : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "manageAdminUsers")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { role?: unknown };
  const role = parseRole(body.role);
  if (!role) return Response.json({ error: "Invalid role." }, { status: 400 });

  const prisma = getPrisma();
  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) return Response.json({ error: "Admin User not found." }, { status: 404 });

  if (target.role === "Admin" && role !== "Admin") {
    const adminCount = await prisma.adminUser.count({ where: { role: "Admin" } });
    if (adminCount <= 1) {
      return Response.json({ error: "Cannot demote the last Admin." }, { status: 409 });
    }
  }

  const row = await prisma.adminUser.update({ where: { id }, data: { role } });
  await prisma.auditLog.create({
    data: {
      id: makeId("AUD"),
      actorAdminUserId: auth.adminUser.id,
      action: "admin_user.role_changed",
      subjectType: "AdminUser",
      subjectId: id,
      reason: `${target.role} -> ${role}`,
      createdAt: new Date(),
    },
  });

  return Response.json({
    id: row.id,
    email: row.email,
    role: row.role,
    createdAt: row.createdAt.toISOString(),
  });
}
