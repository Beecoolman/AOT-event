import { formatParticipantId } from "../domain/participant-id.ts";
import { toLanguage, type Participant } from "../domain/types.ts";
import { getPrisma } from "./prisma.ts";
import type { CreateParticipantInput, ParticipantRepository } from "./types.ts";

const COUNTER_ID = "PARTICIPANT";

function mapParticipant(row: {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  country: string;
  language: string;
  consentedAt: Date;
  createdAt: Date;
}): Participant {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    mobile: row.mobile,
    country: row.country,
    language: toLanguage(row.language),
    consentedAt: row.consentedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export function createPrismaParticipantRepository(): ParticipantRepository {
  const prisma = getPrisma();
  return {
    async findByEmail(email) {
      const row = await prisma.participant.findUnique({ where: { email } });
      return row ? mapParticipant(row) : null;
    },
    async findByMobile(mobile) {
      const row = await prisma.participant.findUnique({ where: { mobile } });
      return row ? mapParticipant(row) : null;
    },
    async findById(id) {
      const row = await prisma.participant.findUnique({ where: { id } });
      return row ? mapParticipant(row) : null;
    },
    async create(input: CreateParticipantInput) {
      // The counter row lock serialises concurrent registrations; a failed insert rolls the number back.
      const row = await prisma.$transaction(
        async (tx) => {
          const counter = await tx.participantCounter.upsert({
            where: { id: COUNTER_ID },
            update: { lastNumber: { increment: 1 } },
            create: { id: COUNTER_ID, lastNumber: 1 },
          });
          return tx.participant.create({
            data: { ...input, id: formatParticipantId(counter.lastNumber) },
          });
        },
        { maxWait: 10_000, timeout: 10_000 },
      );
      return mapParticipant(row);
    },
  };
}
