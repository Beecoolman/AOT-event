import { getCampaignDeps } from "@/services/deps";
import { getParticipantStatus } from "@/services/get-participant-status";

export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    const result = await getParticipantStatus(id, getCampaignDeps());

    if ("error" in result) {
      return Response.json({ error: result.error }, { status: result.status });
    }

    return Response.json(result);
  } catch (error) {
    console.error("status error", error);
    return Response.json({ error: "Status lookup is temporarily unavailable." }, { status: 500 });
  }
}
