import { getPrisma } from "./prisma.ts";
import type { AuditLogRepository, CreateAuditLogInput } from "./admin-types.ts";

export function createPrismaAuditLogRepository(): AuditLogRepository {
  const prisma = getPrisma();
  return {
    async append(input: CreateAuditLogInput) {
      await prisma.auditLog.create({
        data: {
          id: input.id,
          actorAdminUserId: input.actorAdminUserId,
          action: input.action,
          subjectType: input.subjectType,
          subjectId: input.subjectId,
          reason: input.reason,
          createdAt: input.createdAt,
        },
      });
    },
    async listAll() {
      const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: "asc" } });
      return rows.map((row) => ({
        id: row.id,
        actorAdminUserId: row.actorAdminUserId,
        action: row.action,
        subjectType: row.subjectType,
        subjectId: row.subjectId,
        reason: row.reason,
        createdAt: row.createdAt.toISOString(),
      }));
    },
  };
}
