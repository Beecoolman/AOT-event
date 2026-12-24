const NUMBERS_PER_PREFIX = 99;
const LETTERS = 26;

/** AA01 … ZZ99 */
export const MAX_PARTICIPANT_NUMBER = LETTERS * LETTERS * NUMBERS_PER_PREFIX;

/** 1 → AA01, 99 → AA99, 100 → AB01 (ADR-0019). */
export function formatParticipantId(sequence: number) {
  if (!Number.isInteger(sequence) || sequence < 1 || sequence > MAX_PARTICIPANT_NUMBER) {
    throw new RangeError(`Participant number out of range: ${sequence}`);
  }
  const prefix = Math.floor((sequence - 1) / NUMBERS_PER_PREFIX);
  const number = ((sequence - 1) % NUMBERS_PER_PREFIX) + 1;
  const letter = (index: number) => String.fromCharCode(65 + index);
  return `${letter(Math.floor(prefix / LETTERS))}${letter(prefix % LETTERS)}${String(number).padStart(2, "0")}`;
}
