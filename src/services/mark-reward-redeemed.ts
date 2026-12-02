import { can, makeId, text } from "../domain/campaign.ts";
import type { AdminUser, InstantRewardIssuance } from "../domain/types.ts";
import type { AuditLogRepository } from "../repositories/admin-types.ts";
import type { InstantRewardIssuanceRepository } from "../repositories/campaign-ops-types.ts";

export type MarkRewardRedeemedInput = {
  issuanceId: unknown;
  actor: Pick<AdminUser, "id" | "role">;
};

export type MarkRewardRedeemedResult =
  | { ok: true; issuance: InstantRewardIssuance; message: string }
  | { ok: false; error: string; status: number };

export async function markRewardRedeemed(
  input: MarkRewardRedeemedInput,
  deps: { instantRewardIssuances: InstantRewardIssuanceRepository; auditLogs: AuditLogRepository },
): Promise<MarkRewardRedeemedResult> {
  if (!can(input.actor.role, "markRewardRedeemed")) {
    return {
      ok: false,
      error: "You do not have permission to mark rewards redeemed.",
      status: 403,
    };
  }

  const issuanceId = text(input.issuanceId, 40).toUpperCase();
  if (!issuanceId) {
    return { ok: false, error: "Issuance ID is required.", status: 400 };
  }

  const existing = await deps.instantRewardIssuances.findById(issuanceId);
  if (!existing) {
    return { ok: false, error: "Instant reward issuance was not found.", status: 404 };
  }

  if (existing.status !== "awarded") {
    return {
      ok: false,
      error: "Only an awarded issuance can be marked redeemed.",
      status: 409,
    };
  }

  const updated = await deps.instantRewardIssuances.updateStatus({
    id: issuanceId,
    fromStatus: "awarded",
    toStatus: "redeemed",
  });
  if (!updated) {
    return {
      ok: false,
      error: "Only an awarded issuance can be marked redeemed.",
      status: 409,
    };
  }

  await deps.auditLogs.append({
    id: makeId("AUD"),
    actorAdminUserId: input.actor.id,
    action: "instantReward.redeemed",
    subjectType: "InstantRewardIssuance",
    subjectId: updated.id,
    reason: null,
    createdAt: new Date(),
  });

  return { ok: true, issuance: updated, message: "Instant reward marked redeemed." };
}
