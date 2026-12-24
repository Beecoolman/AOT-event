import type { Prisma } from "@prisma/client";

/** Every word must match some field, so "Ada Lovelace" finds first + last name. */
export function participantSearchWhere(query: string): Prisma.ParticipantWhereInput {
  const words = query.trim().split(/\s+/).filter(Boolean);
  return {
    AND: words.map((word) => {
      const contains = { contains: word, mode: "insensitive" as const };
      return {
        OR: [
          { id: contains },
          { firstName: contains },
          { lastName: contains },
          { email: contains },
          { mobile: contains },
        ],
      };
    }),
  };
}
