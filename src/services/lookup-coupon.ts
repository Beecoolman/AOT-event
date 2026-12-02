import { text } from "../domain/campaign.ts";
import type { LuckyDrawCoupon } from "../domain/types.ts";
import type { LuckyDrawCouponRepository } from "../repositories/campaign-ops-types.ts";

export type LookupCouponResult =
  | {
      ok: true;
      coupon: Pick<LuckyDrawCoupon, "id" | "status" | "qrReference" | "claimId" | "participantId">;
    }
  | { ok: false; error: string; status: number };

/** Staff/Viewer coupon scan: status + Participant ID only (ADR-0005). */
export async function lookupCoupon(
  qrReferenceRaw: unknown,
  deps: { coupons: LuckyDrawCouponRepository },
): Promise<LookupCouponResult> {
  const qrReference = text(qrReferenceRaw, 40).toUpperCase();
  if (!qrReference) {
    return { ok: false, error: "QR reference is required.", status: 400 };
  }

  const coupon = await deps.coupons.findByQrReference(qrReference);
  if (!coupon) {
    return { ok: false, error: "Coupon was not found.", status: 404 };
  }

  return {
    ok: true,
    coupon: {
      id: coupon.id,
      status: coupon.status,
      qrReference: coupon.qrReference,
      claimId: coupon.claimId,
      participantId: coupon.participantId,
    },
  };
}
