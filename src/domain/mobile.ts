/** Compose E.164 from calling code + national number. Strips trunk leading 0. */
export function toE164Mobile(callingCode: unknown, nationalNumber: unknown): string | null {
  const code = String(callingCode || "").replace(/\D/g, "");
  let national = String(nationalNumber || "").replace(/\D/g, "");
  if (national.startsWith("0")) national = national.slice(1);
  if (!code || national.length < 6 || national.length > 12) return null;
  const e164 = `+${code}${national}`;
  // E.164: '+' plus at most 15 digits
  if (e164.length < 9 || e164.length > 16) return null;
  return e164;
}
