import type { Claim, ClaimStatus, Participant, ReceiptIdentity } from "../domain/types.ts";

/** The repository issues the Participant ID (ADR-0019). */
export type CreateParticipantInput = Omit<Participant, "id" | "createdAt" | "consentedAt"> & {
  consentedAt: Date;
  createdAt: Date;
};

export type CreateClaimInput = {
  id: string;
  participantId: string;
  merchant: string;
  receiptNo: string;
  purchaseDate: string;
  amountSatang: number;
  receiptContentType: string | null;
  receiptObjectKey: string | null;
  status: "pending";
  rightsAwarded: 0;
  rejectionReason: null;
  createdAt: Date;
};

export interface ParticipantRepository {
  findByEmail(email: string): Promise<Participant | null>;
  findByMobile(mobile: string): Promise<Participant | null>;
  findById(id: string): Promise<Participant | null>;
  create(input: CreateParticipantInput): Promise<Participant>;
}

export interface ClaimRepository {
  create(input: CreateClaimInput): Promise<Claim>;
  findById(id: string): Promise<Claim | null>;
  findByReceiptIdentity(input: ReceiptIdentity): Promise<Claim | null>;
  listByParticipantId(participantId: string): Promise<Claim[]>;
  setReceiptObjectKey(input: { id: string; receiptObjectKey: string }): Promise<Claim>;
  deleteById(id: string): Promise<void>;
  reviewWithAudit(input: {
    id: string;
    status: Extract<ClaimStatus, "verified" | "rejected">;
    rightsAwarded: number;
    rejectionReason: string | null;
    reviewedAt: Date;
    audit: {
      id: string;
      actorAdminUserId: string;
      action: string;
      subjectType: string;
      subjectId: string;
      reason: string | null;
      createdAt: Date;
    };
  }): Promise<Claim | null>;
  reverseWithAudit(input: {
    id: string;
    fromStatus: Extract<ClaimStatus, "verified" | "rejected">;
    toStatus: Extract<ClaimStatus, "verified" | "rejected">;
    rightsAwarded: number;
    rejectionReason: string | null;
    reviewedAt: Date;
    audit: {
      id: string;
      actorAdminUserId: string;
      action: string;
      subjectType: string;
      subjectId: string;
      reason: string | null;
      createdAt: Date;
    };
  }): Promise<Claim | null>;
}

export interface ReceiptStorage {
  putReceipt(input: {
    claimId: string;
    contentType: string;
    body: Uint8Array;
  }): Promise<{ objectKey: string }>;
  getReceipt(input: { objectKey: string }): Promise<{ body: Uint8Array; contentType: string } | null>;
}
