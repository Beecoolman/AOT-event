import { getCampaignDeps } from "@/services/deps";
import { createPostmarkMailer } from "@/repositories/postmark-mailer";
import { registerParticipant } from "@/services/register-participant";
import { sendParticipantId } from "@/services/send-participant-id";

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

    const emailSent = await sendParticipantId(result.participant, createPostmarkMailer());

    return Response.json(
      {
        participantId: result.participant.id,
        message: result.message,
        emailSent,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("registration error", error);
    return Response.json({ error: "Registration is temporarily unavailable.", code: "unavailable" }, { status: 500 });
  }
}
