import { makeId } from "./text.ts";

/** Opaque coupon id + QR reference for Lucky Draw Coupon issuance. */
export function newLuckyDrawCouponIdentity() {
  return {
    id: makeId("CUP"),
    qrReference: makeId("QR"),
  };
}
