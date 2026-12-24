import { toE164Mobile } from "./mobile.ts";
import { normalizeEmail, text } from "./text.ts";
import { toLanguage, type DomainResult, type RegistrationFields } from "./types.ts";

export type RegistrationInput = {
  firstName: unknown;
  lastName: unknown;
  email: unknown;
  callingCode: unknown;
  mobile: unknown;
  country: unknown;
  language: unknown;
  consent: unknown;
};

export function parseRegistrationInput(input: RegistrationInput): DomainResult<RegistrationFields> {
  const firstName = text(input.firstName, 80);
  const lastName = text(input.lastName, 80);
  const email = normalizeEmail(input.email);
  const mobile = toE164Mobile(input.callingCode, input.mobile);
  const country = text(input.country, 80);
  const language = toLanguage(input.language);

  if (!firstName || !lastName || !email.includes("@") || !country || input.consent !== "accepted") {
    return {
      ok: false,
      error: "Please complete all required fields and accept the terms.",
      code: "incomplete",
      status: 400,
    };
  }
  if (!mobile) {
    return { ok: false, error: "Please enter a valid mobile number.", code: "invalidMobile", status: 400 };
  }

  return {
    ok: true,
    value: { firstName, lastName, email, mobile, country, language },
  };
}
