import { createHmac, timingSafeEqual } from "node:crypto";
import type { AdminUser } from "../domain/types.ts";
import type { AdminUserRepository } from "../repositories/admin-types.ts";

const ADMIN_SESSION_COOKIE = "aot_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

type SessionTokenPayload = {
  adminUserId: string;
  exp: number;
};

export type AdminSessionResult =
  | { ok: true; adminUser: AdminUser }
  | { ok: false; error: string; status: number };

export type IssueSessionResult =
  | { ok: true; adminUser: AdminUser; setCookie: string }
  | { ok: false; error: string; status: number };

function sessionSecret() {
  return process.env.SESSION_SECRET || "";
}

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function encodeToken(adminUserId: string, secret: string) {
  const body: SessionTokenPayload = {
    adminUserId,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(body), "utf8").toString("base64url");
  return `${encoded}.${sign(encoded, secret)}`;
}

function decodeToken(token: string | undefined | null, secret: string): SessionTokenPayload | null {
  if (!token || !secret) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded, secret);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionTokenPayload;
    if (!payload.adminUserId || !payload.exp) return null;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function readCookie(request: Request) {
  const header = request.headers.get("cookie") || "";
  const match = header.match(new RegExp(`(?:^|;\\s*)${ADMIN_SESSION_COOKIE}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function cookieHeader(token: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}${secure}`;
}

function clearCookieHeader() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

function toPublicAdmin(record: {
  id: string;
  email: string;
  role: AdminUser["role"];
  createdAt: string;
}): AdminUser {
  return {
    id: record.id,
    email: record.email,
    role: record.role,
    createdAt: record.createdAt,
  };
}

/** Issue a session cookie for a logged-in Admin User. */
export function issueAdminSession(adminUser: AdminUser): IssueSessionResult {
  const secret = sessionSecret();
  if (!secret) {
    return { ok: false, error: "Admin session is not configured.", status: 503 };
  }
  const token = encodeToken(adminUser.id, secret);
  return { ok: true, adminUser, setCookie: cookieHeader(token) };
}

/** Clear the Admin session cookie. */
export function clearAdminSession() {
  return { setCookie: clearCookieHeader() };
}

/**
 * Resolve the current Admin User from the request cookie.
 * Reloads role from the repository (cookie stores id only).
 * Requires an AdminUserRepository — no Prisma fallback.
 */
export async function requireAdminSession(
  request: Request,
  deps: { adminUsers: AdminUserRepository },
): Promise<AdminSessionResult> {
  const secret = sessionSecret();
  if (!secret) {
    return { ok: false, error: "Admin session is not configured.", status: 503 };
  }

  const payload = decodeToken(readCookie(request), secret);
  if (!payload) {
    return { ok: false, error: "Unauthorized.", status: 401 };
  }

  const record = await deps.adminUsers.findById(payload.adminUserId);
  if (!record) {
    return { ok: false, error: "Unauthorized.", status: 401 };
  }

  return { ok: true, adminUser: toPublicAdmin(record) };
}

/** Test seam: encode/decode without HTTP (uses SESSION_SECRET). */
export const adminSessionTest = {
  encodeTokenForTests(adminUserId: string) {
    const secret = sessionSecret();
    if (!secret) return null;
    return encodeToken(adminUserId, secret);
  },
  decodeTokenForTests(token: string) {
    return decodeToken(token, sessionSecret());
  },
  cookieName: ADMIN_SESSION_COOKIE,
};
