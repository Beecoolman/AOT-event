-- CreateTable
CREATE TABLE "Participant" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "consentedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Claim" (
    "id" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "merchant" TEXT NOT NULL,
    "receiptNo" TEXT NOT NULL,
    "purchaseDate" TEXT NOT NULL,
    "amountSatang" INTEGER NOT NULL,
    "receiptContentType" TEXT,
    "receiptObjectKey" TEXT,
    "status" TEXT NOT NULL,
    "rightsAwarded" INTEGER NOT NULL DEFAULT 0,
    "rejectionReason" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Claim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorAdminUserId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "subjectType" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LuckyDrawCoupon" (
    "id" TEXT NOT NULL,
    "claimId" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "qrReference" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LuckyDrawCoupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstantRewardSku" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nameTh" TEXT NOT NULL,
    "nameEn" TEXT,
    "totalStock" INTEGER NOT NULL,
    "remainingStock" INTEGER NOT NULL,
    "winProbabilityPercent" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InstantRewardSku_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstantRewardIssuance" (
    "id" TEXT NOT NULL,
    "claimId" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "skuId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InstantRewardIssuance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignConfig" (
    "id" TEXT NOT NULL,
    "rightsPerVerifiedClaim" INTEGER NOT NULL DEFAULT 1,
    "maxInstantRewardsPerParticipant" INTEGER NOT NULL DEFAULT 1,
    "noWinProbabilityPercent" INTEGER NOT NULL DEFAULT 100,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Participant_email_key" ON "Participant"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Participant_mobile_key" ON "Participant"("mobile");

-- CreateIndex
CREATE INDEX "Claim_participantId_idx" ON "Claim"("participantId");

-- CreateIndex
CREATE INDEX "Claim_status_idx" ON "Claim"("status");

-- CreateIndex
CREATE INDEX "Claim_createdAt_idx" ON "Claim"("createdAt");

-- CreateIndex
CREATE INDEX "Claim_merchant_idx" ON "Claim"("merchant");

-- CreateIndex
CREATE UNIQUE INDEX "Claim_merchant_receiptNo_purchaseDate_key" ON "Claim"("merchant", "receiptNo", "purchaseDate");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE INDEX "AuditLog_actorAdminUserId_idx" ON "AuditLog"("actorAdminUserId");

-- CreateIndex
CREATE INDEX "AuditLog_subjectType_subjectId_idx" ON "AuditLog"("subjectType", "subjectId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "LuckyDrawCoupon_claimId_key" ON "LuckyDrawCoupon"("claimId");

-- CreateIndex
CREATE UNIQUE INDEX "LuckyDrawCoupon_qrReference_key" ON "LuckyDrawCoupon"("qrReference");

-- CreateIndex
CREATE INDEX "LuckyDrawCoupon_participantId_idx" ON "LuckyDrawCoupon"("participantId");

-- CreateIndex
CREATE INDEX "LuckyDrawCoupon_status_idx" ON "LuckyDrawCoupon"("status");

-- CreateIndex
CREATE UNIQUE INDEX "InstantRewardSku_code_key" ON "InstantRewardSku"("code");

-- CreateIndex
CREATE INDEX "InstantRewardIssuance_participantId_idx" ON "InstantRewardIssuance"("participantId");

-- CreateIndex
CREATE INDEX "InstantRewardIssuance_claimId_idx" ON "InstantRewardIssuance"("claimId");

-- CreateIndex
CREATE INDEX "InstantRewardIssuance_skuId_idx" ON "InstantRewardIssuance"("skuId");

-- CreateIndex
CREATE INDEX "InstantRewardIssuance_status_idx" ON "InstantRewardIssuance"("status");

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LuckyDrawCoupon" ADD CONSTRAINT "LuckyDrawCoupon_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LuckyDrawCoupon" ADD CONSTRAINT "LuckyDrawCoupon_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstantRewardIssuance" ADD CONSTRAINT "InstantRewardIssuance_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstantRewardIssuance" ADD CONSTRAINT "InstantRewardIssuance_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstantRewardIssuance" ADD CONSTRAINT "InstantRewardIssuance_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "InstantRewardSku"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
