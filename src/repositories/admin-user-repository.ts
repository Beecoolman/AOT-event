import type { AdminRole } from "../domain/types.ts";
import { getPrisma } from "./prisma.ts";
import type { AdminUserRecord, AdminUserRepository, CreateAdminUserInput } from "./admin-types.ts";

function mapAdmin(row: {
  id: string;
  email: string;
  passwordHash: string;
  role: string;
  createdAt: Date;
}): AdminUserRecord {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role as AdminRole,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createPrismaAdminUserRepository(): AdminUserRepository {
  const prisma = getPrisma();
  return {
    async count() {
      return prisma.adminUser.count();
    },
    async findByEmail(email) {
      const row = await prisma.adminUser.findUnique({ where: { email } });
      return row ? mapAdmin(row) : null;
    },
    async findById(id) {
      const row = await prisma.adminUser.findUnique({ where: { id } });
      return row ? mapAdmin(row) : null;
    },
    async create(input: CreateAdminUserInput) {
      const row = await prisma.adminUser.create({
        data: {
          id: input.id,
          email: input.email,
          passwordHash: input.passwordHash,
          role: input.role,
          createdAt: input.createdAt,
        },
      });
      return mapAdmin(row);
    },
  };
}
