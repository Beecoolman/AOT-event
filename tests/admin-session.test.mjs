import assert from "node:assert/strict";
import test from "node:test";
import { can, capabilitiesFor } from "../src/domain/admin.ts";
import { createMemoryAdminUserRepository } from "../src/repositories/memory.ts";
import { hashPassword } from "../src/services/password.ts";
import {
  adminSessionTest,
  clearAdminSession,
  issueAdminSession,
  requireAdminSession,
} from "../src/services/admin-session.ts";

test("capabilitiesFor matches ADR-0011 matrix", () => {
  assert.equal(can("Viewer", "reviewClaims"), false);
  assert.equal(can("Viewer", "viewOps"), true);
  assert.equal(can("Viewer", "viewAuditLog"), false);
  assert.equal(can("Staff", "reviewClaims"), true);
  assert.equal(can("Staff", "exportReports"), false);
  assert.equal(can("Admin", "exportReports"), true);
  assert.equal(can("Admin", "viewAuditLog"), true);
  assert.equal(can("Admin", "manageAdminUsers"), true);
  assert.ok(capabilitiesFor("Admin").length > capabilitiesFor("Staff").length);
});

test("issueAdminSession and requireAdminSession round-trip via cookie", async () => {
  const previous = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = "test-secret-for-session-module";

  try {
    const adminUsers = createMemoryAdminUserRepository([
      {
        id: "ADM-1",
        email: "staff@example.com",
        passwordHash: hashPassword("password123"),
        role: "Staff",
        createdAt: new Date().toISOString(),
      },
    ]);

    const issued = issueAdminSession({
      id: "ADM-1",
      email: "staff@example.com",
      role: "Staff",
      createdAt: new Date().toISOString(),
    });
    assert.equal(issued.ok, true);
    if (!issued.ok) return;

    const request = new Request("http://localhost/api/admin/me", {
      headers: { cookie: issued.setCookie.split(";")[0] },
    });
    const auth = await requireAdminSession(request, { adminUsers });
    assert.equal(auth.ok, true);
    if (!auth.ok) return;
    assert.equal(auth.adminUser.role, "Staff");
    assert.equal(auth.adminUser.id, "ADM-1");

    const cleared = clearAdminSession();
    assert.match(cleared.setCookie, /Max-Age=0/);
  } finally {
    if (previous === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previous;
  }
});

test("admin session token stores id only and rejects tampering", () => {
  const previous = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = "test-secret-for-session-module";
  try {
    const token = adminSessionTest.encodeTokenForTests("ADM-1");
    assert.ok(token);
    const payload = adminSessionTest.decodeTokenForTests(token);
    assert.equal(payload?.adminUserId, "ADM-1");
    assert.equal("role" in (payload || {}), false);

    const tampered = `${token.slice(0, -2)}xx`;
    assert.equal(adminSessionTest.decodeTokenForTests(tampered), null);
  } finally {
    if (previous === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previous;
  }
});

test("requireAdminSession fails closed without SESSION_SECRET", async () => {
  const previous = process.env.SESSION_SECRET;
  delete process.env.SESSION_SECRET;
  try {
    const auth = await requireAdminSession(new Request("http://localhost/"), {
      adminUsers: createMemoryAdminUserRepository([]),
    });
    assert.equal(auth.ok, false);
    if (auth.ok) return;
    assert.equal(auth.status, 503);
  } finally {
    if (previous === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previous;
  }
});
