import { getCampaignDeps } from "@/services/deps";
import { submitClaim } from "@/services/submit-claim";

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const result = await submitClaim(
      {
        participantId: data.get("participantId"),
        merchant: data.get("merchant"),
        receiptNo: data.get("receiptNo"),
        purchaseDate: data.get("purchaseDate"),
        amount: data.get("amount"),
        receipt: data.get("receipt"),
      },
      getCampaignDeps(),
    );

    if (!result.ok) {
      return Response.json({ error: result.error }, { status: result.status });
    }

    return Response.json(
      {
        claimId: result.claim.id,
        status: result.claim.status,
        message: result.message,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("claim error", error);
    return Response.json({ error: "Receipt submission is temporarily unavailable." }, { status: 500 });
  }
}
