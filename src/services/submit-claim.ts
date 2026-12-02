import { makeId, parseClaimInput, type ClaimInput } from "../domain/campaign.ts";
import type { Claim } from "../domain/types.ts";
import { isUniqueConstraintError } from "../repositories/prisma-errors.ts";
import type { ClaimRepository, ParticipantRepository, ReceiptStorage } from "../repositories/types.ts";

export type SubmitClaimResult =
  | { ok: true; claim: Claim; message: string }
  | { ok: false; error: string; status: number };

export async function submitClaim(
  input: ClaimInput,
  deps: {
    participants: ParticipantRepository;
    claims: ClaimRepository;
    receipts: ReceiptStorage;
  },
): Promise<SubmitClaimResult> {
  const parsed = parseClaimInput(input);
  if (!parsed.ok) return parsed;

  const participant = await deps.participants.findById(parsed.value.participantId);
  if (!participant) {
    return { ok: false, error: "Participant ID was not found.", status: 404 };
  }

  const duplicate = await deps.claims.findByReceiptIdentity({
    merchant: parsed.value.merchant,
    receiptNo: parsed.value.receiptNo,
    purchaseDate: parsed.value.purchaseDate,
  });
  if (duplicate) {
    return {
      ok: false,
      error: "This receipt has already been submitted for the campaign.",
      status: 409,
    };
  }

  const claimId = makeId("CLM");
  let claim: Claim;
  try {
    claim = await deps.claims.create({
      id: claimId,
      participantId: parsed.value.participantId,
      merchant: parsed.value.merchant,
      receiptNo: parsed.value.receiptNo,
      purchaseDate: parsed.value.purchaseDate,
      amountSatang: parsed.value.amountSatang,
      receiptContentType: parsed.value.receiptContentType,
      receiptObjectKey: null,
      status: "pending",
      rightsAwarded: 0,
      rejectionReason: null,
      createdAt: new Date(),
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        ok: false,
        error: "This receipt has already been submitted for the campaign.",
        status: 409,
      };
    }
    throw error;
  }

  try {
    const body = new Uint8Array(await parsed.value.receipt.arrayBuffer());
    const { objectKey } = await deps.receipts.putReceipt({
      claimId,
      contentType: parsed.value.receiptContentType,
      body,
    });
    claim = await deps.claims.setReceiptObjectKey({ id: claimId, receiptObjectKey: objectKey });
  } catch (error) {
    await deps.claims.deleteById(claimId);
    throw error;
  }

  return {
    ok: true,
    claim,
    message: "Receipt received for verification.",
  };
}
