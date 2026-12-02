import type { AdminRole, AdminUser } from "../domain/types.ts";

export type CreateAdminUserInput = {
  id: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  createdAt: Date;
};

export type AdminUserRecord = AdminUser & { passwordHash: string };

export interface AdminUserRepository {
  count(): Promise<number>;
  findByEmail(email: string): Promise<AdminUserRecord | null>;
  findById(id: string): Promise<AdminUserRecord | null>;
  create(input: CreateAdminUserInput): Promise<AdminUserRecord>;
}

export type CreateAuditLogInput = {
  id: string;
  actorAdminUserId: string;
  action: string;
  subjectType: string;
  subjectId: string;
  reason: string | null;
  createdAt: Date;
};

export interface AuditLogRepository {
  append(input: CreateAuditLogInput): Promise<void>;
  listAll(): Promise<
    Array<{
      id: string;
      actorAdminUserId: string;
      action: string;
      subjectType: string;
      subjectId: string;
      reason: string | null;
      createdAt: string;
    }>
  >;
}
