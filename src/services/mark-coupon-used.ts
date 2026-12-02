import { can, makeId, text } from "../domain/campaign.ts";
import type { AdminUser, LuckyDrawCoupon } from "../domain/types.ts";
import type { AuditLogRepository } from "../repositories/admin-types.ts";
import type { LuckyDrawCouponRepository } from "../repositories/campaign-ops-types.ts";

export type MarkCouponUsedInput = {
  couponId?: unknown;
  qrReference?: unknown;
  actor: Pick<AdminUser, "id" | "role">;
};

export type MarkCouponUsedResult =
  | { ok: true; coupon: LuckyDrawCoupon; message: string }
  | { ok: false; error: string; status: number };

export async function markCouponUsed(
  input: MarkCouponUsedInput,
  deps: { coupons: LuckyDrawCouponRepository; auditLogs: AuditLogRepository },
): Promise<MarkCouponUsedResult> {
  if (!can(input.actor.role, "markCouponUsed")) {
    return { ok: false, error: "You do not have permission to mark coupons used.", status: 403 };
  }

  const couponId = text(input.couponId, 40).toUpperCase();
  const qrReference = text(input.qrReference, 40).toUpperCase();

  let coupon = couponId ? await deps.coupons.findById(couponId) : null;
  if (!coupon && qrReference) {
    coupon = await deps.coupons.findByQrReference(qrReference);
  }
  if (!coupon) {
    return { ok: false, error: "Coupon was not found.", status: 404 };
  }

  if (coupon.status !== "valid") {
    return {
      ok: false,
      error: "Only a valid coupon can be marked used.",
      status: 409,
    };
  }

  const updated = await deps.coupons.updateStatus({
    id: coupon.id,
    fromStatus: "valid",
    toStatus: "used",
  });
  if (!updated) {
    return {
      ok: false,
      error: "Only a valid coupon can be marked used.",
      status: 409,
    };
  }

  await deps.auditLogs.append({
    id: makeId("AUD"),
    actorAdminUserId: input.actor.id,
    action: "coupon.used",
    subjectType: "LuckyDrawCoupon",
    subjectId: updated.id,
    reason: null,
    createdAt: new Date(),
  });

  return { ok: true, coupon: updated, message: "Coupon marked used." };
}
