import { getCampaignDeps } from "@/services/deps";
import { registerParticipant } from "@/services/register-participant";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      firstName?: unknown;
      lastName?: unknown;
      email?: unknown;
      callingCode?: unknown;
      mobile?: unknown;
      country?: unknown;
      language?: unknown;
      consent?: unknown;
    };
    const result = await registerParticipant(
      {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        callingCode: body.callingCode,
        mobile: body.mobile,
        country: body.country,
        language: body.language,
        consent: body.consent,
      },
      getCampaignDeps(),
    );

    if (!result.ok) {
      return Response.json({ error: result.error, code: result.code }, { status: result.status });
    }

    return Response.json(
      {
        participantId: result.participant.id,
        message: result.message,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("registration error", error);
    return Response.json({ error: "Registration is temporarily unavailable.", code: "unavailable" }, { status: 500 });
  }
}
