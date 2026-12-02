import { can } from "@/domain/admin";
import type { AdminRole } from "@/domain/types";
import { makeId } from "@/domain/campaign";
import { requireAdminSession } from "@/services/admin-session";
import { hashPassword } from "@/services/password";
import { getCampaignDeps } from "@/services/deps";
import { getPrisma } from "@/repositories/prisma";

function parseRole(value: unknown): AdminRole | null {
  return value === "Admin" || value === "Staff" || value === "Viewer" ? value : null;
}

export async function GET(request: Request) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "manageAdminUsers")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const prisma = getPrisma();
  const rows = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } });
  return Response.json({
    items: rows.map((row) => ({
      id: row.id,
      email: row.email,
      role: row.role,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const deps = getCampaignDeps();
  const auth = await requireAdminSession(request, deps);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "manageAdminUsers")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = (await request.json()) as { email?: unknown; role?: unknown; password?: unknown };
  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const role = parseRole(body.role);
  const password = String(body.password || "");
  if (!email || !role || password.length < 8) {
    return Response.json({ error: "Provide email, role, and password (min 8)." }, { status: 400 });
  }

  const prisma = getPrisma();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    return Response.json({ error: "Email already exists." }, { status: 409 });
  }

  const row = await prisma.adminUser.create({
    data: {
      id: makeId("ADM"),
      email,
      role,
      passwordHash: await hashPassword(password),
    },
  });
  await prisma.auditLog.create({
    data: {
      id: makeId("AUD"),
      actorAdminUserId: auth.adminUser.id,
      action: "admin_user.created",
      subjectType: "AdminUser",
      subjectId: row.id,
      reason: null,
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
