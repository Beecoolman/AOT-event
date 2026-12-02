import type { Participant } from "../domain/types.ts";
import { getPrisma } from "./prisma.ts";
import type { CreateParticipantInput, ParticipantRepository } from "./types.ts";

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
    language: row.language === "en" ? "en" : "th",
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
      const row = await prisma.participant.create({
        data: {
          id: input.id,
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          mobile: input.mobile,
          country: input.country,
          language: input.language,
          consentedAt: input.consentedAt,
          createdAt: input.createdAt,
        },
      });
      return mapParticipant(row);
    },
  };
}
