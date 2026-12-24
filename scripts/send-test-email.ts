// Sends one sample Participant ID email: pnpm email:test you@your-domain.com [th|en|zh]
import { buildParticipantIdEmail } from "../src/domain/participant-id-email.ts";
import { toLanguage } from "../src/domain/types.ts";
import { createPostmarkMailer } from "../src/repositories/postmark-mailer.ts";

const [to, language] = process.argv.slice(2);
const mailer = createPostmarkMailer();

if (!to?.includes("@")) {
  console.error("Usage: pnpm email:test you@your-domain.com [th|en|zh]");
  process.exitCode = 1;
} else if (!mailer) {
  console.error("Fill in POSTMARK_SERVER_TOKEN and EMAIL_FROM in .env first.");
  process.exitCode = 1;
} else {
  const result = await mailer.send(
    buildParticipantIdEmail({ id: "AA01", firstName: "Test", email: to, language: toLanguage(language) }),
  );
  if (result.ok) console.log("Postmark accepted the email. Check the inbox.");
  else {
    console.error(`Not sent: ${result.reason}`);
    process.exitCode = 1;
  }
}
