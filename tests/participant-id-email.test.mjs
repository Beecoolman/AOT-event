import assert from "node:assert/strict";
import test from "node:test";
import { buildParticipantIdEmail } from "../src/domain/participant-id-email.ts";
import { createPostmarkMailer } from "../src/repositories/postmark-mailer.ts";
import { sendParticipantId } from "../src/services/send-participant-id.ts";

const participant = { id: "AA01", firstName: "Ada", email: "ada@example.com", language: "en" };
const env = { POSTMARK_SERVER_TOKEN: "token", EMAIL_FROM: "noreply@example.com" };

test("Participant ID email is written in the Participant's language", () => {
  const subjects = ["th", "en", "zh"].map((language) => {
    const email = buildParticipantIdEmail({ ...participant, language });
    assert.equal(email.to, "ada@example.com");
    assert.match(email.text, /AA01/);
    assert.match(email.html, /AA01/);
    return email.subject;
  });
  assert.equal(new Set(subjects).size, 3);
});

test("Participant ID email escapes the name in HTML", () => {
  const email = buildParticipantIdEmail({ ...participant, firstName: '<a href="x">hi</a>' });
  assert.doesNotMatch(email.html, /<a href/);
});

test("Postmark mailer is off until the token and sender are set", () => {
  assert.equal(createPostmarkMailer({}), null);
  assert.equal(createPostmarkMailer({ POSTMARK_SERVER_TOKEN: "token", EMAIL_FROM: " " }), null);
});

test("Postmark mailer sends the message and reports rejection without the recipient", async () => {
  let request;
  const mailer = createPostmarkMailer(env, async (url, init) => {
    request = { url, init };
    return Response.json({ ErrorCode: 0 });
  });
  assert.deepEqual(await mailer.send(buildParticipantIdEmail(participant)), { ok: true });
  assert.equal(request.init.headers["x-postmark-server-token"], "token");
  const body = JSON.parse(request.init.body);
  assert.equal(body.From, "noreply@example.com");
  assert.equal(body.To, "ada@example.com");

  const rejected = createPostmarkMailer(env, async () =>
    Response.json({ ErrorCode: 412, Message: "ada@example.com" }, { status: 422 }),
  );
  const result = await rejected.send(buildParticipantIdEmail(participant));
  assert.deepEqual(result, { ok: false, reason: "HTTP 422, Postmark ErrorCode 412" });
});

test("sendParticipantId never throws when the provider is unreachable or not configured", async (t) => {
  t.mock.method(console, "warn", () => {});
  t.mock.method(console, "error", () => {});
  const offline = createPostmarkMailer(env, async () => {
    throw new TypeError("fetch failed");
  });
  assert.equal(await sendParticipantId(participant, offline), false);
  assert.equal(await sendParticipantId(participant, null), false);
});
