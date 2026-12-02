import { can, makeId, text } from "../domain/campaign.ts";
import { validateInstantWinProbabilityTable } from "../domain/instant-win.ts";
import type { AdminUser, CampaignConfig, InstantRewardSku } from "../domain/types.ts";
import type { AuditLogRepository } from "../repositories/admin-types.ts";
import type {
  CampaignConfigRepository,
  InstantRewardSkuRepository,
} from "../repositories/campaign-ops-types.ts";

export type ConfigureInstantWinSkuInput = {
  code: unknown;
  nameTh: unknown;
  nameEn?: unknown;
  totalStock: unknown;
  remainingStock: unknown;
  winProbabilityPercent: unknown;
  active?: unknown;
};

export type ConfigureInstantWinInput = {
  skus: ConfigureInstantWinSkuInput[];
  noWinProbabilityPercent: unknown;
  maxInstantRewardsPerParticipant: unknown;
  rightsPerVerifiedClaim?: unknown;
  actor: Pick<AdminUser, "id" | "role">;
};

export type ConfigureInstantWinResult =
  | { ok: true; config: CampaignConfig; skus: InstantRewardSku[]; message: string }
  | { ok: false; error: string; status: number };

function parseNonNegInt(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim());
  if (!Number.isInteger(n) || n < 0) return null;
  return n;
}

export async function configureInstantWin(
  input: ConfigureInstantWinInput,
  deps: {
    campaignConfig: CampaignConfigRepository;
    instantRewardSkus: InstantRewardSkuRepository;
    auditLogs: AuditLogRepository;
  },
): Promise<ConfigureInstantWinResult> {
  if (!can(input.actor.role, "configureInstantWin")) {
    return {
      ok: false,
      error: "You do not have permission to configure Instant Win.",
      status: 403,
    };
  }

  if (!Array.isArray(input.skus)) {
    return { ok: false, error: "skus must be an array.", status: 400 };
  }

  const noWinProbabilityPercent = parseNonNegInt(input.noWinProbabilityPercent);
  const maxInstantRewardsPerParticipant = parseNonNegInt(input.maxInstantRewardsPerParticipant);
  if (noWinProbabilityPercent === null || noWinProbabilityPercent > 100) {
    return { ok: false, error: "noWinProbabilityPercent must be an integer from 0 to 100.", status: 400 };
  }
  if (maxInstantRewardsPerParticipant === null) {
    return {
      ok: false,
      error: "maxInstantRewardsPerParticipant must be a non-negative integer.",
      status: 400,
    };
  }

  let rightsPerVerifiedClaim: number | undefined;
  if (input.rightsPerVerifiedClaim !== undefined) {
    const parsed = parseNonNegInt(input.rightsPerVerifiedClaim);
    if (parsed === null || parsed < 1) {
      return {
        ok: false,
        error: "rightsPerVerifiedClaim must be a positive integer.",
        status: 400,
      };
    }
    rightsPerVerifiedClaim = parsed;
  }

  const parsedSkus: Array<{
    code: string;
    nameTh: string;
    nameEn: string | null;
    totalStock: number;
    remainingStock: number;
    winProbabilityPercent: number;
    active: boolean;
  }> = [];

  for (const raw of input.skus) {
    const code = text(raw.code, 40).toUpperCase();
    const nameTh = text(raw.nameTh, 120);
    const nameEn = raw.nameEn === undefined || raw.nameEn === null ? null : text(raw.nameEn, 120) || null;
    const totalStock = parseNonNegInt(raw.totalStock);
    const remainingStock = parseNonNegInt(raw.remainingStock);
    const winProbabilityPercent = parseNonNegInt(raw.winProbabilityPercent);
    const active = raw.active === undefined ? true : Boolean(raw.active);

    if (!code || !nameTh || totalStock === null || remainingStock === null || winProbabilityPercent === null) {
      return {
        ok: false,
        error: "Each SKU needs code, nameTh, totalStock, remainingStock, and winProbabilityPercent.",
        status: 400,
      };
    }
    if (remainingStock > totalStock) {
      return {
        ok: false,
        error: `remainingStock cannot exceed totalStock for SKU ${code}.`,
        status: 400,
      };
    }
    if (winProbabilityPercent > 100) {
      return {
        ok: false,
        error: `winProbabilityPercent cannot exceed 100 for SKU ${code}.`,
        status: 400,
      };
    }

    parsedSkus.push({
      code,
      nameTh,
      nameEn,
      totalStock,
      remainingStock,
      winProbabilityPercent,
      active,
    });
  }

  const tableCheck = validateInstantWinProbabilityTable(parsedSkus, noWinProbabilityPercent);
  if (!tableCheck.ok) {
    return { ok: false, error: tableCheck.error, status: 400 };
  }

  const codes = parsedSkus.map((sku) => sku.code);
  const skus: InstantRewardSku[] = [];
  for (const sku of parsedSkus) {
    const saved = await deps.instantRewardSkus.upsertByCode({
      ...sku,
      idIfCreate: makeId("SKU"),
    });
    skus.push(saved);
  }
  await deps.instantRewardSkus.setActiveByCodesNotIn(codes, false);

  const config = await deps.campaignConfig.update({
    rightsPerVerifiedClaim,
    maxInstantRewardsPerParticipant,
    noWinProbabilityPercent,
  });

  await deps.auditLogs.append({
    id: makeId("AUD"),
    actorAdminUserId: input.actor.id,
    action: "instantWin.configured",
    subjectType: "CampaignConfig",
    subjectId: config.id,
    reason: null,
    createdAt: new Date(),
  });

  const allSkus = await deps.instantRewardSkus.listAll();
  return {
    ok: true,
    config,
    skus: allSkus,
    message: "Instant Win configuration saved.",
  };
}
