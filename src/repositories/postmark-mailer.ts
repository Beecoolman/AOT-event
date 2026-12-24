import type { EmailMessage } from "../domain/participant-id-email.ts";

export type SendEmailResult = { ok: true } | { ok: false; reason: string };

export type Mailer = { send(message: EmailMessage): Promise<SendEmailResult> };

const ENDPOINT = "https://api.postmarkapp.com/email";
/** Registration waits for the send, so a slow provider must not hold it for long. */
const TIMEOUT_MS = 5000;

/** Null when POSTMARK_SERVER_TOKEN or EMAIL_FROM is missing: registration then works without email. */
export function createPostmarkMailer(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: typeof fetch = fetch,
): Mailer | null {
  const token = env.POSTMARK_SERVER_TOKEN?.trim();
  const from = env.EMAIL_FROM?.trim();
  if (!token || !from) return null;

  return {
    async send(message) {
      try {
        const response = await fetchImpl(ENDPOINT, {
          method: "POST",
          headers: {
            accept: "application/json",
            "content-type": "application/json",
            "x-postmark-server-token": token,
          },
          body: JSON.stringify({
            From: from,
            To: message.to,
            Subject: message.subject,
            TextBody: message.text,
            HtmlBody: message.html,
            MessageStream: "outbound",
          }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        const data = (await response.json().catch(() => ({}))) as { ErrorCode?: number };
        if (response.ok && data.ErrorCode === 0) return { ok: true };
        // Postmark's Message can contain the recipient address, so only the code is kept.
        return { ok: false, reason: `HTTP ${response.status}, Postmark ErrorCode ${data.ErrorCode ?? "unknown"}` };
      } catch (error) {
        return { ok: false, reason: error instanceof Error ? error.name : "unknown error" };
      }
    },
  };
}
