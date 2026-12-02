import { PrismaClient } from "@prisma/client";
import { makeId } from "../src/domain/text.ts";

const prisma = new PrismaClient();

const DEFAULT_CAMPAIGN_CONFIG_ID = "CAMPAIGN";

/** Active SKU win % + no-win must equal 100 (ADR-0007). */
const SEED_SKUS = [
  {
    code: "TOTE-BAG",
    nameTh: "กระเป๋าผ้า THE WONDER IN MOTION",
    nameEn: "THE WONDER IN MOTION tote bag",
    winProbabilityPercent: 10,
  },
  {
    code: "LUGGAGE-TAG",
    nameTh: "ป้ายกระเป๋าเดินทาง AOT",
    nameEn: "AOT luggage tag",
    winProbabilityPercent: 12,
  },
  {
    code: "POWERBANK",
    nameTh: "พาวเวอร์แบงก์พกพา",
    nameEn: "Portable power bank",
    winProbabilityPercent: 5,
  },
  {
    code: "COFFEE-VOUCHER",
    nameTh: "บัตรกำนัลเครื่องดื่มสุวรรณภูมิ",
    nameEn: "Suvarnabhumi beverage voucher",
    winProbabilityPercent: 8,
  },
  {
    code: "ANNIV-PIN",
    nameTh: "เข็มกลัดครบรอบ 20 ปี สุวรรณภูมิ",
    nameEn: "Suvarnabhumi 20th anniversary pin",
    winProbabilityPercent: 5,
  },
] as const;

function randomStock(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  const skuWinTotal = SEED_SKUS.reduce((sum, sku) => sum + sku.winProbabilityPercent, 0);
  const noWinProbabilityPercent = 100 - skuWinTotal;
  if (noWinProbabilityPercent < 0) {
    throw new Error("Seed SKU probabilities exceed 100.");
  }

  for (const sku of SEED_SKUS) {
    const stock = randomStock(30, 200);
    const saved = await prisma.instantRewardSku.upsert({
      where: { code: sku.code },
      update: {
        nameTh: sku.nameTh,
        nameEn: sku.nameEn,
        totalStock: stock,
        remainingStock: stock,
        winProbabilityPercent: sku.winProbabilityPercent,
        active: true,
      },
      create: {
        id: makeId("SKU"),
        code: sku.code,
        nameTh: sku.nameTh,
        nameEn: sku.nameEn,
        totalStock: stock,
        remainingStock: stock,
        winProbabilityPercent: sku.winProbabilityPercent,
        active: true,
      },
    });
    console.log(
      `SKU ${saved.code}: stock ${saved.remainingStock}/${saved.totalStock}, win ${saved.winProbabilityPercent}%`,
    );
  }

  const config = await prisma.campaignConfig.upsert({
    where: { id: DEFAULT_CAMPAIGN_CONFIG_ID },
    update: {
      noWinProbabilityPercent,
      maxInstantRewardsPerParticipant: 1,
      rightsPerVerifiedClaim: 1,
    },
    create: {
      id: DEFAULT_CAMPAIGN_CONFIG_ID,
      rightsPerVerifiedClaim: 1,
      maxInstantRewardsPerParticipant: 1,
      noWinProbabilityPercent,
    },
  });

  console.log(
    `CampaignConfig: no-win ${config.noWinProbabilityPercent}% (SKU wins ${skuWinTotal}% + no-win = 100%)`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
