import assert from "node:assert/strict";
import test from "node:test";
import {
  parseRegistrationInput,
  parseClaimInput,
  rightsForReviewedClaim,
  isCampaignPurchaseDate,
  formatParticipantId,
  MAX_PARTICIPANT_NUMBER,
} from "../src/domain/campaign.ts";

test("parseRegistrationInput accepts a complete registration", () => {
  const result = parseRegistrationInput({
    firstName: "Ada",
    lastName: "Lovelace",
    email: "Ada@Example.com",
    callingCode: "+66",
    mobile: "812345678",
    country: "Thailand",
    language: "th",
    consent: "accepted",
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.email, "ada@example.com");
  assert.equal(result.value.mobile, "+66812345678");
  assert.equal(result.value.language, "th");
});

test("parseRegistrationInput rejects incomplete registration", () => {
  const result = parseRegistrationInput({
    firstName: "",
    lastName: "Lovelace",
    email: "ada@example.com",
    callingCode: "+66",
    mobile: "812345678",
    country: "Thailand",
    language: "th",
    consent: "accepted",
  });

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.status, 400);
  assert.equal(result.code, "incomplete");
});

test("parseRegistrationInput strips trunk zero and rejects short national numbers", () => {
  const withTrunk = parseRegistrationInput({
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    callingCode: "+66",
    mobile: "0812345678",
    country: "Thailand",
    language: "th",
    consent: "accepted",
  });
  assert.equal(withTrunk.ok, true);
  if (!withTrunk.ok) return;
  assert.equal(withTrunk.value.mobile, "+66812345678");

  const tooShort = parseRegistrationInput({
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    callingCode: "+66",
    mobile: "123",
    country: "Thailand",
    language: "th",
    consent: "accepted",
  });
  assert.equal(tooShort.ok, false);
  assert.equal(tooShort.code, "invalidMobile");
});

test("parseClaimInput builds a pending claim draft with Receipt Identity fields", () => {
  const receipt = new File([new Uint8Array([1, 2, 3])], "receipt.jpg", {
    type: "image/jpeg",
  });
  const result = parseClaimInput({
    participantId: "aa01",
    merchant: "Demo Shop",
    receiptNo: "R-100",
    purchaseDate: "2026-08-29",
    amount: "500",
    receipt,
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.participantId, "AA01");
  assert.equal(result.value.merchant, "Demo Shop");
  assert.equal(result.value.receiptNo, "R-100");
  assert.equal(result.value.purchaseDate, "2026-08-29");
  assert.equal(result.value.amountSatang, 50000);
  assert.equal(result.value.receiptContentType, "image/jpeg");
  assert.equal(result.value.status, "pending");
  assert.equal(result.value.rightsAwarded, 0);
});

test("parseClaimInput accepts purchase dates outside the Campaign window for now", () => {
  const receipt = new File([new Uint8Array([1, 2, 3])], "receipt.jpg", {
    type: "image/jpeg",
  });
  const result = parseClaimInput({
    participantId: "AA01",
    merchant: "Demo Shop",
    receiptNo: "R-100",
    purchaseDate: "2026-08-20",
    amount: "500",
    receipt,
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.purchaseDate, "2026-08-20");
});

test("parseClaimInput rejects invalid purchase date format", () => {
  const receipt = new File([new Uint8Array([1, 2, 3])], "receipt.jpg", {
    type: "image/jpeg",
  });
  const result = parseClaimInput({
    participantId: "AA01",
    merchant: "Demo Shop",
    receiptNo: "R-100",
    purchaseDate: "29/08/2026",
    amount: "500",
    receipt,
  });

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.status, 400);
});

test("isCampaignPurchaseDate accepts any YYYY-MM-DD for now", () => {
  assert.equal(isCampaignPurchaseDate("2026-08-24"), true);
  assert.equal(isCampaignPurchaseDate("2026-09-24"), true);
  assert.equal(isCampaignPurchaseDate("2026-08-23"), true);
  assert.equal(isCampaignPurchaseDate("2026-09-25"), true);
  assert.equal(isCampaignPurchaseDate("2026-13-01"), true);
  assert.equal(isCampaignPurchaseDate("29/08/2026"), false);
  assert.equal(isCampaignPurchaseDate(""), false);
});

test("rightsForReviewedClaim awards configured rights when verified", () => {
  assert.equal(rightsForReviewedClaim("verified"), 1);
  assert.equal(rightsForReviewedClaim("rejected"), 0);
  assert.equal(rightsForReviewedClaim("verified", 2), 2);
  assert.equal(rightsForReviewedClaim("rejected", 2), 0);
});

test("drawInstantWin respects probability table and no-win bucket", async () => {
  const { drawInstantWin, validateInstantWinProbabilityTable } = await import(
    "../src/domain/campaign.ts"
  );

  assert.equal(
    validateInstantWinProbabilityTable(
      [{ winProbabilityPercent: 30, active: true }],
      70,
    ).ok,
    true,
  );
  assert.equal(
    validateInstantWinProbabilityTable(
      [{ winProbabilityPercent: 30, active: true }],
      60,
    ).ok,
    false,
  );

  const skus = [{ id: "SKU-1", winProbabilityPercent: 50, active: true }];
  assert.equal(drawInstantWin(skus, 50, 0), "SKU-1");
  assert.equal(drawInstantWin(skus, 50, 0.49), "SKU-1");
  assert.equal(drawInstantWin(skus, 50, 0.5), null);
});

test("formatParticipantId counts AA01 to AA99, then AB01, up to ZZ99", () => {
  assert.equal(formatParticipantId(1), "AA01");
  assert.equal(formatParticipantId(99), "AA99");
  assert.equal(formatParticipantId(100), "AB01");
  assert.equal(formatParticipantId(26 * 99), "AZ99");
  assert.equal(formatParticipantId(26 * 99 + 1), "BA01");
  assert.equal(formatParticipantId(MAX_PARTICIPANT_NUMBER), "ZZ99");
  assert.throws(() => formatParticipantId(0), RangeError);
  assert.throws(() => formatParticipantId(MAX_PARTICIPANT_NUMBER + 1), RangeError);
});

test("parseRegistrationInput keeps Chinese as the Participant language", () => {
  const input = {
    firstName: "伟",
    lastName: "王",
    email: "wang@example.com",
    callingCode: "+86",
    mobile: "13812345678",
    country: "China",
    language: "zh",
    consent: "accepted",
  };
  const zh = parseRegistrationInput(input);
  assert.equal(zh.ok && zh.value.language, "zh");
  const unknown = parseRegistrationInput({ ...input, language: "xx" });
  assert.equal(unknown.ok && unknown.value.language, "th");
});
