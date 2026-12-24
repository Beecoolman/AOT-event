import { parseRegistrationInput, type RegistrationInput } from "../domain/campaign.ts";
import type { Participant, RegistrationErrorCode } from "../domain/types.ts";
import { isUniqueConstraintError } from "../repositories/prisma-errors.ts";
import type { ParticipantRepository } from "../repositories/types.ts";

export type RegisterParticipantResult =
  | { ok: true; participant: Participant; message: string }
  | { ok: false; error: string; code?: RegistrationErrorCode; status: number };

export async function registerParticipant(
  input: RegistrationInput,
  deps: { participants: ParticipantRepository },
): Promise<RegisterParticipantResult> {
  const parsed = parseRegistrationInput(input);
  if (!parsed.ok) return parsed;

  const existingEmail = await deps.participants.findByEmail(parsed.value.email);
  if (existingEmail) {
    return {
      ok: false,
      error: "This email is already registered for the campaign.",
      code: "emailTaken",
      status: 409,
    };
  }

  const existingMobile = await deps.participants.findByMobile(parsed.value.mobile);
  if (existingMobile) {
    return {
      ok: false,
      error: "This mobile number is already registered for the campaign.",
      code: "mobileTaken",
      status: 409,
    };
  }

  const now = new Date();
  try {
    const participant = await deps.participants.create({
      ...parsed.value,
      consentedAt: now,
      createdAt: now,
    });

    return {
      ok: true,
      participant,
      message: "Registration complete.",
    };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        ok: false,
        error: "This email or mobile is already registered for the campaign.",
        code: "contactTaken",
        status: 409,
      };
    }
    throw error;
  }
}
