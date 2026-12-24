export type Language = "th" | "en" | "zh";

export function toLanguage(value: unknown): Language {
  return value === "en" || value === "zh" ? value : "th";
}

export type ClaimStatus = "pending" | "verified" | "rejected";

export type AdminRole = "Admin" | "Staff" | "Viewer";

export type LuckyDrawCouponStatus = "valid" | "used" | "cancelled";

export type InstantRewardIssuanceStatus = "awarded" | "redeemed" | "revoked";

export type Participant = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  country: string;
  language: Language;
  consentedAt: string;
  createdAt: string;
};

export type AdminUser = {
  id: string;
  email: string;
  role: AdminRole;
  createdAt: string;
};

export type AuditLogEntry = {
  id: string;
  actorAdminUserId: string;
  action: string;
  subjectType: string;
  subjectId: string;
  reason: string | null;
  createdAt: string;
};

export type ReceiptIdentity = {
  merchant: string;
  receiptNo: string;
  purchaseDate: string;
};

export type Claim = {
  id: string;
  participantId: string;
  merchant: string;
  receiptNo: string;
  purchaseDate: string;
  amountSatang: number;
  receiptContentType: string | null;
  receiptObjectKey: string | null;
  status: ClaimStatus;
  rightsAwarded: number;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export type LuckyDrawCoupon = {
  id: string;
  claimId: string;
  participantId: string;
  qrReference: string;
  status: LuckyDrawCouponStatus;
  issuedAt: string;
  createdAt: string;
};

export type InstantRewardSku = {
  id: string;
  code: string;
  nameTh: string;
  nameEn: string | null;
  totalStock: number;
  remainingStock: number;
  winProbabilityPercent: number;
  active: boolean;
  createdAt: string;
};

export type InstantRewardIssuance = {
  id: string;
  claimId: string;
  participantId: string;
  skuId: string;
  status: InstantRewardIssuanceStatus;
  createdAt: string;
};

export type CampaignConfig = {
  id: string;
  rightsPerVerifiedClaim: number;
  maxInstantRewardsPerParticipant: number;
  noWinProbabilityPercent: number;
  updatedAt: string;
};

export type ParticipantStatus = {
  participantId: string;
  claimCount: number;
  verifiedCount: number;
  pendingCount: number;
  rejectedCount: number;
  rightsAwarded: number;
  coupons: Array<Pick<LuckyDrawCoupon, "id" | "status" | "qrReference" | "claimId">>;
  instantRewards: Array<{
    id: string;
    skuId: string;
    skuCode: string;
    skuNameTh: string;
    status: InstantRewardIssuanceStatus;
    claimId: string;
  }>;
};

export type RegistrationFields = {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  country: string;
  language: Language;
};

export type ClaimDraft = {
  participantId: string;
  merchant: string;
  receiptNo: string;
  purchaseDate: string;
  amountSatang: number;
  receipt: File;
  receiptContentType: string;
  status: "pending";
  rightsAwarded: 0;
  rejectionReason: null;
};

/** Lets the campaign page show the error in the visitor's language. */
export type RegistrationErrorCode =
  | "incomplete"
  | "invalidMobile"
  | "emailTaken"
  | "mobileTaken"
  | "contactTaken"
  | "unavailable";

export type DomainError = {
  ok: false;
  error: string;
  code?: RegistrationErrorCode;
  status: number;
};

export type DomainSuccess<T> = {
  ok: true;
  value: T;
};

export type DomainResult<T> = DomainSuccess<T> | DomainError;

export function toParticipantStatus(
  participantId: string,
  claims: Claim[],
  extras: {
    coupons?: ParticipantStatus["coupons"];
    instantRewards?: ParticipantStatus["instantRewards"];
  } = {},
): ParticipantStatus {
  return {
    participantId,
    claimCount: claims.length,
    verifiedCount: claims.filter((claim) => claim.status === "verified").length,
    pendingCount: claims.filter((claim) => claim.status === "pending").length,
    rejectedCount: claims.filter((claim) => claim.status === "rejected").length,
    rightsAwarded: claims.reduce((total, claim) => total + claim.rightsAwarded, 0),
    coupons: extras.coupons ?? [],
    instantRewards: extras.instantRewards ?? [],
  };
}
