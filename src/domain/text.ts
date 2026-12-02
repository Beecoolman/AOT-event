export function makeId(prefix: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  const token = Array.from(bytes, (value) => value.toString(36).padStart(2, "0"))
    .join("")
    .toUpperCase()
    .slice(0, 8);
  return `${prefix}-${token}`;
}

export function normalizeEmail(value: unknown) {
  return String(value || "").trim().toLowerCase();
}

export function text(value: unknown, maxLength = 160) {
  return String(value || "").trim().slice(0, maxLength);
}
