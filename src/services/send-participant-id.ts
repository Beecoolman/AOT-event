import { buildParticipantIdEmail } from "../domain/participant-id-email.ts";
import type { Participant } from "../domain/types.ts";
import type { Mailer } from "../repositories/postmark-mailer.ts";

/** The Participant is already registered at this point, so a failed email is logged and never thrown. */
export async function sendParticipantId(participant: Participant, mailer: Mailer | null): Promise<boolean> {
  if (!mailer) {
    console.warn(`participant email skipped for ${participant.id}: POSTMARK_SERVER_TOKEN or EMAIL_FROM is not set`);
    return false;
  }
  const result = await mailer.send(buildParticipantIdEmail(participant));
  if (!result.ok) console.error(`participant email failed for ${participant.id}: ${result.reason}`);
  return result.ok;
}
