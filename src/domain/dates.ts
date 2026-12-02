/**
 * Accept any YYYY-MM-DD purchase date for now.
 * Campaign window (24 Aug – 24 Sep 2026) can be re-enabled later.
 */
export function isCampaignPurchaseDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}
