import assert from "node:assert/strict";
import test from "node:test";
import {
  createMemoryAdminUserRepository,
  createMemoryAuditLogRepository,
  createMemoryCampaignConfigRepository,
  createMemoryClaimRepository,
  createMemoryInstantRewardIssuanceRepository,
  createMemoryInstantRewardSkuRepository,
  createMemoryLuckyDrawCouponRepository,
  createMemoryParticipantRepository,
  createMemoryReceiptStorage,
} from "../src/repositories/memory.ts";
import { hashPassword } from "../src/services/password.ts";
import { registerParticipant } from "../src/services/register-participant.ts";
import { submitClaim } from "../src/services/submit-claim.ts";
import { getParticipantStatus } from "../src/services/get-participant-status.ts";
import { reviewClaim } from "../src/services/review-claim.ts";
import { reverseClaimStatus } from "../src/services/reverse-claim-status.ts";
import { lookupCoupon } from "../src/services/lookup-coupon.ts";
import { markCouponUsed } from "../src/services/mark-coupon-used.ts";
import { markRewardRedeemed } from "../src/services/mark-reward-redeemed.ts";
import { configureInstantWin } from "../src/services/configure-instant-win.ts";
import { loginAdmin } from "../src/services/login-admin.ts";

function deps() {
  const auditEntries = [];
  const instantRewardSkus = createMemoryInstantRewardSkuRepository();
  return {
    participants: createMemoryParticipantRepository(),
    claims: createMemoryClaimRepository([], auditEntries),
    receipts: createMemoryReceiptStorage(),
    adminUsers: createMemoryAdminUserRepository([
      {
        id: "ADM-STAFF1",
        email: "staff@example.com",
        passwordHash: hashPassword("password123"),
        role: "Staff",
        createdAt: new Date().toISOString(),
      },
      {
        id: "ADM-VIEWER1",
        email: "viewer@example.com",
        passwordHash: hashPassword("password123"),
        role: "Viewer",
        createdAt: new Date().toISOString(),
      },
      {
        id: "ADM-ADMIN1",
        email: "admin@example.com",
        passwordHash: hashPassword("password123"),
        role: "Admin",
        createdAt: new Date().toISOString(),
      },
    ]),
    auditLogs: createMemoryAuditLogRepository(auditEntries),
    coupons: createMemoryLuckyDrawCouponRepository(),
    instantRewardSkus,
    instantRewardIssuances: createMemoryInstantRewardIssuanceRepository([], instantRewardSkus),
    campaignConfig: createMemoryCampaignConfigRepository(),
  };
}

async function pendingClaim(repositories, overrides = {}) {
  const email = overrides.email ?? "ada@example.com";
  const mobile = overrides.mobile ?? "812345678";
  const receiptNo = overrides.receiptNo ?? "R-200";
  const registered = await registerParticipant(
    {
      firstName: "Ada",
      lastName: "Lovelace",
      email,
      callingCode: "+66",
      mobile,
      country: "Thailand",
      language: "th",
      consent: "accepted",
    },
    repositories,
  );
  assert.equal(registered.ok, true);
  if (!registered.ok) throw new Error("register failed");

  const receipt = new File([new Uint8Array([1, 2, 3])], "receipt.jpg", {
    type: "image/jpeg",
  });
  const submitted = await submitClaim(
    {
      participantId: registered.participant.id,
      merchant: "Demo Shop",
      receiptNo,
      purchaseDate: "2026-09-01",
      amount: "1200",
      receipt,
    },
    repositories,
  );
  assert.equal(submitted.ok, true);
  if (!submitted.ok) throw new Error("submit failed");
  return { registered, submitted };
}

async function configureGuaranteedWin(repositories, stock = 1) {
  const configured = await configureInstantWin(
    {
      skus: [
        {
          code: "PRIZE-A",
          nameTh: "รางวัล A",
          nameEn: "Prize A",
          totalStock: stock,
          remainingStock: stock,
          winProbabilityPercent: 100,
          active: true,
        },
      ],
      noWinProbabilityPercent: 0,
      maxInstantRewardsPerParticipant: 1,
      actor: { id: "ADM-ADMIN1", role: "Admin" },
    },
    repositories,
  );
  assert.equal(configured.ok, true);
  return configured;
}

test("registerParticipant persists a Participant and rejects duplicate email", async () => {
  const repositories = deps();
  const first = await registerParticipant(
    {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      callingCode: "+66",
      mobile: "812345678",
      country: "Thailand",
      language: "th",
      consent: "accepted",
    },
    repositories,
  );
  assert.equal(first.ok, true);
  if (!first.ok) return;
  assert.equal(first.participant.mobile, "+66812345678");
  assert.equal(first.participant.id, "AA01");

  const duplicate = await registerParticipant(
    {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ADA@example.com",
      callingCode: "+66",
      mobile: "912345678",
      country: "Thailand",
      language: "th",
      consent: "accepted",
    },
    repositories,
  );
  assert.equal(duplicate.ok, false);
  if (duplicate.ok) return;
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.code, "emailTaken");
});

test("registerParticipant rejects duplicate E.164 mobile", async () => {
  const repositories = deps();
  const first = await registerParticipant(
    {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      callingCode: "+66",
      mobile: "0812345678",
      country: "Thailand",
      language: "th",
      consent: "accepted",
    },
    repositories,
  );
  assert.equal(first.ok, true);
  if (!first.ok) return;

  const duplicate = await registerParticipant(
    {
      firstName: "Grace",
      lastName: "Hopper",
      email: "grace@example.com",
      callingCode: "+66",
      mobile: "812345678",
      country: "Thailand",
      language: "th",
      consent: "accepted",
    },
    repositories,
  );
  assert.equal(duplicate.ok, false);
  if (duplicate.ok) return;
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.code, "mobileTaken");
});

test("submitClaim uploads receipt bytes and blocks duplicate Receipt Identity", async () => {
  const repositories = deps();
  const registered = await registerParticipant(
    {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      callingCode: "+66",
      mobile: "812345678",
      country: "Thailand",
      language: "th",
      consent: "accepted",
    },
    repositories,
  );
  assert.equal(registered.ok, true);
  if (!registered.ok) return;

  const receipt = new File([new Uint8Array([1, 2, 3])], "receipt.jpg", {
    type: "image/jpeg",
  });
  const first = await submitClaim(
    {
      participantId: registered.participant.id,
      merchant: "Demo Shop",
      receiptNo: "R-100",
      purchaseDate: "2026-08-29",
      amount: "500",
      receipt,
    },
    repositories,
  );
  assert.equal(first.ok, true);
  if (!first.ok) return;
  assert.equal(first.claim.status, "pending");
  assert.ok(first.claim.receiptObjectKey);
  assert.equal(repositories.receipts.objects.has(first.claim.receiptObjectKey), true);

  const duplicate = await submitClaim(
    {
      participantId: registered.participant.id,
      merchant: "Demo Shop",
      receiptNo: "R-100",
      purchaseDate: "2026-08-29",
      amount: "500",
      receipt,
    },
    repositories,
  );
  assert.equal(duplicate.ok, false);
  if (duplicate.ok) return;
  assert.equal(duplicate.status, 409);
});

test("reviewClaim awards one right when verified and writes audit", async () => {
  const repositories = deps();
  const { registered, submitted } = await pendingClaim(repositories);

  const reviewed = await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  assert.equal(reviewed.ok, true);
  if (!reviewed.ok) return;
  assert.equal(reviewed.claim.status, "verified");
  assert.equal(reviewed.claim.rightsAwarded, 1);
  assert.equal(reviewed.claim.rejectionReason, null);
  assert.ok(repositories.auditLogs.entries.some((row) => row.action === "claim.verified"));
  assert.ok(repositories.auditLogs.entries.some((row) => row.action === "coupon.issued"));

  const status = await getParticipantStatus(registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.participantId, registered.participant.id);
  assert.equal(status.claimCount, 1);
  assert.equal(status.verifiedCount, 1);
  assert.equal(status.pendingCount, 0);
  assert.equal(status.rejectedCount, 0);
  assert.equal(status.rightsAwarded, 1);
  assert.equal(status.coupons.length, 1);
  assert.equal(status.coupons[0].status, "valid");
  assert.equal(status.instantRewards.length, 0);
});

test("reviewClaim requires rejection reason and stores it", async () => {
  const repositories = deps();
  const { submitted } = await pendingClaim(repositories);

  const missing = await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "rejected",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  assert.equal(missing.ok, false);
  if (missing.ok) return;
  assert.equal(missing.status, 400);

  const rejected = await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "rejected",
      reason: "Blurry receipt",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  assert.equal(rejected.ok, true);
  if (!rejected.ok) return;
  assert.equal(rejected.claim.status, "rejected");
  assert.equal(rejected.claim.rejectionReason, "Blurry receipt");
  assert.equal(rejected.claim.rightsAwarded, 0);
  assert.equal(repositories.auditLogs.entries[0].action, "claim.rejected");
  assert.equal(repositories.auditLogs.entries[0].reason, "Blurry receipt");

  const coupons = await repositories.coupons.listByParticipantId(rejected.claim.participantId);
  assert.equal(coupons.length, 0);
});

test("Viewer cannot review claims", async () => {
  const repositories = deps();
  const { submitted } = await pendingClaim(repositories);

  const reviewed = await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-VIEWER1", role: "Viewer" },
    },
    repositories,
  );
  assert.equal(reviewed.ok, false);
  if (reviewed.ok) return;
  assert.equal(reviewed.status, 403);
  assert.equal(repositories.auditLogs.entries.length, 0);
});

test("verify creates coupon; lookup returns participant id without PII fields", async () => {
  const repositories = deps();
  const { registered, submitted } = await pendingClaim(repositories);

  const reviewed = await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  assert.equal(reviewed.ok, true);

  const coupons = await repositories.coupons.listByParticipantId(registered.participant.id);
  assert.equal(coupons.length, 1);
  assert.equal(coupons[0].status, "valid");
  assert.equal(coupons[0].claimId, submitted.claim.id);

  const lookedUp = await lookupCoupon(coupons[0].qrReference, repositories);
  assert.equal(lookedUp.ok, true);
  if (!lookedUp.ok) return;
  assert.equal(lookedUp.coupon.participantId, registered.participant.id);
  assert.equal(lookedUp.coupon.status, "valid");
  assert.equal("email" in lookedUp.coupon, false);
  assert.equal("mobile" in lookedUp.coupon, false);
});

test("instant win decrements stock on verify", async () => {
  const repositories = deps();
  await configureGuaranteedWin(repositories, 2);
  const { registered, submitted } = await pendingClaim(repositories);

  const reviewed = await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
      randomUnit: 0,
    },
    repositories,
  );
  assert.equal(reviewed.ok, true);

  const skus = await repositories.instantRewardSkus.listAll();
  assert.equal(skus[0].remainingStock, 1);

  const status = await getParticipantStatus(registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.instantRewards.length, 1);
  assert.equal(status.instantRewards[0].status, "awarded");
  assert.equal(status.instantRewards[0].skuCode, "PRIZE-A");
});

test("instant win stock miss still verifies with coupon and no reward", async () => {
  const repositories = deps();
  await configureGuaranteedWin(repositories, 0);
  const { registered, submitted } = await pendingClaim(repositories);

  const reviewed = await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
      randomUnit: 0,
    },
    repositories,
  );
  assert.equal(reviewed.ok, true);
  if (!reviewed.ok) return;
  assert.equal(reviewed.claim.status, "verified");

  const status = await getParticipantStatus(registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.coupons.length, 1);
  assert.equal(status.instantRewards.length, 0);
  assert.equal(status.rightsAwarded, 1);
});

test("instant win skips reward when participant is at cap", async () => {
  const repositories = deps();
  await configureGuaranteedWin(repositories, 5);
  await configureInstantWin(
    {
      skus: [
        {
          code: "PRIZE-A",
          nameTh: "รางวัล A",
          totalStock: 5,
          remainingStock: 5,
          winProbabilityPercent: 100,
          active: true,
        },
      ],
      noWinProbabilityPercent: 0,
      maxInstantRewardsPerParticipant: 1,
      actor: { id: "ADM-ADMIN1", role: "Admin" },
    },
    repositories,
  );

  const first = await pendingClaim(repositories, { receiptNo: "R-CAP-1" });
  await reviewClaim(
    {
      claimId: first.submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
      randomUnit: 0,
    },
    repositories,
  );

  const receipt = new File([new Uint8Array([1, 2, 3])], "receipt.jpg", { type: "image/jpeg" });
  const second = await submitClaim(
    {
      participantId: first.registered.participant.id,
      merchant: "Demo Shop",
      receiptNo: "R-CAP-2",
      purchaseDate: "2026-09-02",
      amount: "500",
      receipt,
    },
    repositories,
  );
  assert.equal(second.ok, true);
  if (!second.ok) return;

  const reviewed = await reviewClaim(
    {
      claimId: second.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
      randomUnit: 0,
    },
    repositories,
  );
  assert.equal(reviewed.ok, true);

  const status = await getParticipantStatus(first.registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.coupons.length, 2);
  assert.equal(status.instantRewards.length, 1);
  assert.equal(status.rightsAwarded, 2);
});

test("configureInstantWin validates probability table and role gate", async () => {
  const repositories = deps();

  const forbidden = await configureInstantWin(
    {
      skus: [],
      noWinProbabilityPercent: 100,
      maxInstantRewardsPerParticipant: 1,
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  assert.equal(forbidden.ok, false);
  if (forbidden.ok) return;
  assert.equal(forbidden.status, 403);

  const badSum = await configureInstantWin(
    {
      skus: [
        {
          code: "PRIZE-A",
          nameTh: "A",
          totalStock: 1,
          remainingStock: 1,
          winProbabilityPercent: 50,
          active: true,
        },
      ],
      noWinProbabilityPercent: 40,
      maxInstantRewardsPerParticipant: 1,
      actor: { id: "ADM-ADMIN1", role: "Admin" },
    },
    repositories,
  );
  assert.equal(badSum.ok, false);
  if (badSum.ok) return;
  assert.equal(badSum.status, 400);
});

test("markCouponUsed is irreversible and role-gated", async () => {
  const repositories = deps();
  const { submitted } = await pendingClaim(repositories);
  await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  const coupons = await repositories.coupons.listByParticipantId(submitted.claim.participantId);
  assert.equal(coupons.length, 1);

  const viewerDenied = await markCouponUsed(
    { couponId: coupons[0].id, actor: { id: "ADM-VIEWER1", role: "Viewer" } },
    repositories,
  );
  assert.equal(viewerDenied.ok, false);
  if (viewerDenied.ok) return;
  assert.equal(viewerDenied.status, 403);

  const marked = await markCouponUsed(
    { couponId: coupons[0].id, actor: { id: "ADM-STAFF1", role: "Staff" } },
    repositories,
  );
  assert.equal(marked.ok, true);
  if (!marked.ok) return;
  assert.equal(marked.coupon.status, "used");

  const again = await markCouponUsed(
    { couponId: coupons[0].id, actor: { id: "ADM-STAFF1", role: "Staff" } },
    repositories,
  );
  assert.equal(again.ok, false);
  if (again.ok) return;
  assert.equal(again.status, 409);
});

test("markRewardRedeemed is irreversible and role-gated", async () => {
  const repositories = deps();
  await configureGuaranteedWin(repositories, 1);
  const { registered, submitted } = await pendingClaim(repositories);
  await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
      randomUnit: 0,
    },
    repositories,
  );

  const status = await getParticipantStatus(registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.instantRewards.length, 1);
  const issuanceId = status.instantRewards[0].id;

  const viewerDenied = await markRewardRedeemed(
    { issuanceId, actor: { id: "ADM-VIEWER1", role: "Viewer" } },
    repositories,
  );
  assert.equal(viewerDenied.ok, false);
  if (viewerDenied.ok) return;
  assert.equal(viewerDenied.status, 403);

  const redeemed = await markRewardRedeemed(
    { issuanceId, actor: { id: "ADM-STAFF1", role: "Staff" } },
    repositories,
  );
  assert.equal(redeemed.ok, true);
  if (!redeemed.ok) return;
  assert.equal(redeemed.issuance.status, "redeemed");

  const again = await markRewardRedeemed(
    { issuanceId, actor: { id: "ADM-STAFF1", role: "Staff" } },
    repositories,
  );
  assert.equal(again.ok, false);
  if (again.ok) return;
  assert.equal(again.status, 409);
});

test("Admin reverse verified→rejected cancels coupon, revokes issuance, no stock restore", async () => {
  const repositories = deps();
  await configureGuaranteedWin(repositories, 2);
  const { registered, submitted } = await pendingClaim(repositories);

  await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
      randomUnit: 0,
    },
    repositories,
  );

  const skusBefore = await repositories.instantRewardSkus.listAll();
  assert.equal(skusBefore[0].remainingStock, 1);

  const staffDenied = await reverseClaimStatus(
    {
      claimId: submitted.claim.id,
      status: "rejected",
      reason: "Wrong merchant",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  assert.equal(staffDenied.ok, false);
  if (staffDenied.ok) return;
  assert.equal(staffDenied.status, 403);

  const reversed = await reverseClaimStatus(
    {
      claimId: submitted.claim.id,
      status: "rejected",
      reason: "Wrong merchant",
      actor: { id: "ADM-ADMIN1", role: "Admin" },
    },
    repositories,
  );
  assert.equal(reversed.ok, true);
  if (!reversed.ok) return;
  assert.equal(reversed.claim.status, "rejected");
  assert.equal(reversed.claim.rightsAwarded, 0);

  const status = await getParticipantStatus(registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.coupons[0].status, "cancelled");
  assert.equal(status.instantRewards[0].status, "revoked");
  assert.equal(status.rightsAwarded, 0);

  const skusAfter = await repositories.instantRewardSkus.listAll();
  assert.equal(skusAfter[0].remainingStock, 1);
});

test("Admin reverse rejected→verified re-runs outcomes", async () => {
  const repositories = deps();
  await configureGuaranteedWin(repositories, 2);
  const { registered, submitted } = await pendingClaim(repositories);

  await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "rejected",
      reason: "Blurry",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );

  const reversed = await reverseClaimStatus(
    {
      claimId: submitted.claim.id,
      status: "verified",
      reason: "Receipt clarified",
      actor: { id: "ADM-ADMIN1", role: "Admin" },
      randomUnit: 0,
    },
    repositories,
  );
  assert.equal(reversed.ok, true);
  if (!reversed.ok) return;
  assert.equal(reversed.claim.status, "verified");
  assert.equal(reversed.claim.rightsAwarded, 1);

  const status = await getParticipantStatus(registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.coupons.length, 1);
  assert.equal(status.coupons[0].status, "valid");
  assert.equal(status.instantRewards.length, 1);
  assert.equal(status.instantRewards[0].status, "awarded");
});

test("Admin re-verify after cancel issues a new coupon for the same claim", async () => {
  const repositories = deps();
  const { registered, submitted } = await pendingClaim(repositories);

  await reviewClaim(
    {
      claimId: submitted.claim.id,
      status: "verified",
      actor: { id: "ADM-STAFF1", role: "Staff" },
    },
    repositories,
  );
  const firstCoupons = await repositories.coupons.listByParticipantId(registered.participant.id);
  assert.equal(firstCoupons.length, 1);
  const firstQr = firstCoupons[0].qrReference;

  await reverseClaimStatus(
    {
      claimId: submitted.claim.id,
      status: "rejected",
      reason: "Mistake",
      actor: { id: "ADM-ADMIN1", role: "Admin" },
    },
    repositories,
  );

  const reVerified = await reverseClaimStatus(
    {
      claimId: submitted.claim.id,
      status: "verified",
      reason: "Corrected",
      actor: { id: "ADM-ADMIN1", role: "Admin" },
    },
    repositories,
  );
  assert.equal(reVerified.ok, true);

  const status = await getParticipantStatus(registered.participant.id, repositories);
  assert.equal("error" in status, false);
  if ("error" in status) return;
  assert.equal(status.coupons.length, 1);
  assert.equal(status.coupons[0].status, "valid");
  assert.notEqual(status.coupons[0].qrReference, firstQr);
});

test("loginAdmin authenticates Staff and rejects bad password", async () => {
  const repositories = deps();
  const ok = await loginAdmin(
    { email: "staff@example.com", password: "password123" },
    { adminUsers: repositories.adminUsers, bootstrap: null },
  );
  assert.equal(ok.ok, true);
  if (!ok.ok) return;
  assert.equal(ok.adminUser.role, "Staff");

  const bad = await loginAdmin(
    { email: "staff@example.com", password: "wrong" },
    { adminUsers: repositories.adminUsers, bootstrap: null },
  );
  assert.equal(bad.ok, false);
  if (bad.ok) return;
  assert.equal(bad.status, 401);
});

test("bootstrapAdminIfEmpty only creates when login matches bootstrap env", async () => {
  const empty = {
    adminUsers: createMemoryAdminUserRepository([]),
  };
  const bootstrap = { email: "bootstrap@example.com", password: "bootstrap-secret" };

  const wrong = await loginAdmin(
    { email: "other@example.com", password: "bootstrap-secret" },
    { ...empty, bootstrap },
  );
  assert.equal(wrong.ok, false);
  assert.equal(await empty.adminUsers.count(), 0);

  const created = await loginAdmin(
    { email: "bootstrap@example.com", password: "bootstrap-secret" },
    { ...empty, bootstrap },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.equal(created.adminUser.role, "Admin");
  assert.equal(await empty.adminUsers.count(), 1);
});

test("parseClaimInput still sets rightsAwarded to zero for pending drafts", async () => {
  const { parseClaimInput } = await import("../src/domain/campaign.ts");
  const receipt = new File([new Uint8Array([1])], "receipt.jpg", { type: "image/jpeg" });
  const result = parseClaimInput({
    participantId: "AA01",
    merchant: "Demo Shop",
    receiptNo: "R-1",
    purchaseDate: "2026-08-24",
    amount: "100",
    receipt,
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.rightsAwarded, 0);
  assert.equal(result.value.rejectionReason, null);
});
