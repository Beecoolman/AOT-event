import type { InstantRewardSku } from "./types.ts";

export type InstantWinSkuChance = Pick<InstantRewardSku, "id" | "winProbabilityPercent" | "active">;

/** SKU percents (active only) + no-win must equal 100. */
export function validateInstantWinProbabilityTable(
  skus: Array<Pick<InstantRewardSku, "winProbabilityPercent" | "active">>,
  noWinProbabilityPercent: number,
): { ok: true } | { ok: false; error: string } {
  if (!Number.isInteger(noWinProbabilityPercent) || noWinProbabilityPercent < 0 || noWinProbabilityPercent > 100) {
    return { ok: false, error: "noWinProbabilityPercent must be an integer from 0 to 100." };
  }

  let skuTotal = 0;
  for (const sku of skus) {
    if (!sku.active) continue;
    if (!Number.isInteger(sku.winProbabilityPercent) || sku.winProbabilityPercent < 0) {
      return { ok: false, error: "Each active SKU winProbabilityPercent must be a non-negative integer." };
    }
    skuTotal += sku.winProbabilityPercent;
  }

  if (skuTotal + noWinProbabilityPercent !== 100) {
    return {
      ok: false,
      error: "Active SKU probabilities plus no-win must sum to 100.",
    };
  }

  return { ok: true };
}

/**
 * Draw from the fixed probability table (ADR-0007).
 * `randomUnit` is in [0, 1). Returns SKU id or null for no-win.
 */
export function drawInstantWin(
  skus: InstantWinSkuChance[],
  noWinProbabilityPercent: number,
  randomUnit: number = Math.random(),
): string | null {
  const active = skus.filter((sku) => sku.active && sku.winProbabilityPercent > 0);
  const roll = Math.min(99, Math.floor(Math.max(0, randomUnit) * 100));
  let cursor = 0;
  for (const sku of active) {
    cursor += sku.winProbabilityPercent;
    if (roll < cursor) return sku.id;
  }
  void noWinProbabilityPercent;
  return null;
}
