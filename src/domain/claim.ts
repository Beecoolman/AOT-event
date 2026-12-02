import { isCampaignPurchaseDate } from "./dates.ts";
import { text } from "./text.ts";
import type { ClaimDraft, DomainResult } from "./types.ts";

const allowedReceiptTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ClaimInput = {
  participantId: unknown;
  merchant: unknown;
  receiptNo: unknown;
  purchaseDate: unknown;
  amount: unknown;
  receipt: unknown;
};

export function parseClaimInput(input: ClaimInput): DomainResult<ClaimDraft> {
  const participantId = text(input.participantId, 40).toUpperCase();
  const merchant = text(input.merchant, 120);
  const receiptNo = text(input.receiptNo, 80);
  const purchaseDate = text(input.purchaseDate, 10);
  const amount = Number(input.amount);
  const receipt = input.receipt;

  if (
    !participantId ||
    !merchant ||
    !receiptNo ||
    !isCampaignPurchaseDate(purchaseDate) ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return {
      ok: false,
      error: "Please check the receipt details and purchase date.",
      status: 400,
    };
  }

  if (
    !(receipt instanceof File) ||
    receipt.size === 0 ||
    receipt.size > 1024 * 1024 ||
    !allowedReceiptTypes.has(receipt.type)
  ) {
    return {
      ok: false,
      error: "Upload a JPG, PNG or WEBP receipt image. Large images are optimized automatically.",
      status: 400,
    };
  }

  return {
    ok: true,
    value: {
      participantId,
      merchant,
      receiptNo,
      purchaseDate,
      amountSatang: Math.round(amount * 100),
      receipt,
      receiptContentType: receipt.type,
      status: "pending",
      rightsAwarded: 0,
      rejectionReason: null,
    },
  };
}
