import { makeId, normalizeEmail } from "../domain/campaign.ts";
import type { AdminUser } from "../domain/types.ts";
import type { AdminUserRepository } from "../repositories/admin-types.ts";
import { isUniqueConstraintError } from "../repositories/prisma-errors.ts";
import { hashPassword, verifyPassword } from "./password.ts";

export type BootstrapCredentials = {
  email: string;
  password: string;
};

export function readBootstrapCredentialsFromEnv(): BootstrapCredentials | null {
  const email = normalizeEmail(process.env.ADMIN_BOOTSTRAP_EMAIL);
  const password = String(process.env.ADMIN_BOOTSTRAP_PASSWORD || "");
  if (!email.includes("@") || password.length < 8) return null;
  return { email, password };
}

/** Create the first Admin only when submitted credentials match bootstrap and no Admin Users exist. */
export async function bootstrapAdminIfEmpty(
  input: { email: string; password: string },
  deps: {
    adminUsers: AdminUserRepository;
    bootstrap: BootstrapCredentials | null;
  },
) {
  const bootstrap = deps.bootstrap;
  if (!bootstrap) return { created: false as const, missingEnv: true as const };
  if (input.email !== bootstrap.email || input.password !== bootstrap.password) {
    return { created: false as const };
  }

  const count = await deps.adminUsers.count();
  if (count > 0) return { created: false as const };

  const existing = await deps.adminUsers.findByEmail(bootstrap.email);
  if (existing) return { created: false as const };

  try {
    await deps.adminUsers.create({
      id: makeId("ADM"),
      email: bootstrap.email,
      passwordHash: hashPassword(bootstrap.password),
      role: "Admin",
      createdAt: new Date(),
    });
    return { created: true as const };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { created: false as const };
    }
    throw error;
  }
}

export type LoginAdminResult =
  | { ok: true; adminUser: AdminUser }
  | { ok: false; error: string; status: number };

export async function loginAdmin(
  input: { email: unknown; password: unknown },
  deps: {
    adminUsers: AdminUserRepository;
    bootstrap: BootstrapCredentials | null;
  },
): Promise<LoginAdminResult> {
  const email = normalizeEmail(input.email);
  const password = String(input.password || "");
  if (!email.includes("@") || !password) {
    return { ok: false, error: "Invalid email or password.", status: 401 };
  }

  await bootstrapAdminIfEmpty(
    { email, password },
    { adminUsers: deps.adminUsers, bootstrap: deps.bootstrap },
  );

  const record = await deps.adminUsers.findByEmail(email);
  if (!record || !verifyPassword(password, record.passwordHash)) {
    return { ok: false, error: "Invalid email or password.", status: 401 };
  }

  return {
    ok: true,
    adminUser: {
      id: record.id,
      email: record.email,
      role: record.role,
      createdAt: record.createdAt,
    },
  };
}
