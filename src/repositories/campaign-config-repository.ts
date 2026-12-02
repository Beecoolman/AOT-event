import type { CampaignConfig } from "../domain/types.ts";
import type { CampaignConfigRepository, UpdateCampaignConfigInput } from "./campaign-ops-types.ts";
import { getPrisma } from "./prisma.ts";

const DEFAULT_CAMPAIGN_CONFIG_ID = "CAMPAIGN";

function mapConfig(row: {
  id: string;
  rightsPerVerifiedClaim: number;
  maxInstantRewardsPerParticipant: number;
  noWinProbabilityPercent: number;
  updatedAt: Date;
}): CampaignConfig {
  return {
    id: row.id,
    rightsPerVerifiedClaim: row.rightsPerVerifiedClaim,
    maxInstantRewardsPerParticipant: row.maxInstantRewardsPerParticipant,
    noWinProbabilityPercent: row.noWinProbabilityPercent,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function createPrismaCampaignConfigRepository(): CampaignConfigRepository {
  const prisma = getPrisma();
  return {
    async getOrCreateDefault() {
      const existing = await prisma.campaignConfig.findUnique({
        where: { id: DEFAULT_CAMPAIGN_CONFIG_ID },
      });
      if (existing) return mapConfig(existing);
      const created = await prisma.campaignConfig.create({
        data: {
          id: DEFAULT_CAMPAIGN_CONFIG_ID,
          rightsPerVerifiedClaim: 1,
          maxInstantRewardsPerParticipant: 1,
          noWinProbabilityPercent: 100,
        },
      });
      return mapConfig(created);
    },
    async update(input: UpdateCampaignConfigInput) {
      await this.getOrCreateDefault();
      const row = await prisma.campaignConfig.update({
        where: { id: DEFAULT_CAMPAIGN_CONFIG_ID },
        data: {
          ...(input.rightsPerVerifiedClaim !== undefined
            ? { rightsPerVerifiedClaim: input.rightsPerVerifiedClaim }
            : {}),
          maxInstantRewardsPerParticipant: input.maxInstantRewardsPerParticipant,
          noWinProbabilityPercent: input.noWinProbabilityPercent,
        },
      });
      return mapConfig(row);
    },
  };
}
