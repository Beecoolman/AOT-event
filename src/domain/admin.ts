import type { AdminRole } from "./types.ts";

/** Named permission derived from an Admin User role (ADR-0011). */
export type AdminCapability =
  | "viewOps"
  | "reviewClaims"
  | "markCouponUsed"
  | "markRewardRedeemed"
  | "reverseClaimStatus"
  | "exportReports"
  | "configureInstantWin"
  | "viewAuditLog"
  | "manageAdminUsers";

const byRole: Record<AdminRole, readonly AdminCapability[]> = {
  Viewer: ["viewOps"],
  Staff: ["viewOps", "reviewClaims", "markCouponUsed", "markRewardRedeemed"],
  Admin: [
    "viewOps",
    "reviewClaims",
    "markCouponUsed",
    "markRewardRedeemed",
    "reverseClaimStatus",
    "exportReports",
    "configureInstantWin",
    "viewAuditLog",
    "manageAdminUsers",
  ],
};

export function capabilitiesFor(role: AdminRole): readonly AdminCapability[] {
  return byRole[role];
}

export function can(role: AdminRole, capability: AdminCapability) {
  return byRole[role].includes(capability);
}

/** @deprecated Prefer can(role, "reviewClaims") */
export function canReviewClaims(role: AdminRole) {
  return can(role, "reviewClaims");
}
