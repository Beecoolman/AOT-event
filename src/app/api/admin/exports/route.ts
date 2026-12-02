import { can } from "@/domain/admin";
import { requireAdminSession } from "@/services/admin-session";
import { getCampaignDeps } from "@/services/deps";
import { getPrisma } from "@/repositories/prisma";

function csvEscape(value: string | number | null | undefined) {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export async function GET(request: Request) {
  const auth = await requireAdminSession(request, getCampaignDeps());
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  if (!can(auth.adminUser.role, "exportReports")) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const dataset = searchParams.get("dataset") || "claims";
  const format = searchParams.get("format") || "csv";
  if (format !== "csv") {
    return Response.json({ error: "Only CSV export is supported in this round." }, { status: 400 });
  }

  const prisma = getPrisma();
  let headers: string[] = [];
  let rows: string[][] = [];

  if (dataset === "participants") {
    headers = ["participantId", "firstName", "lastName", "email", "mobile", "country", "createdAt"];
    const data = await prisma.participant.findMany({ orderBy: { createdAt: "asc" } });
    rows = data.map((row) => [
      row.id,
      row.firstName,
      row.lastName,
      row.email,
      row.mobile,
      row.country,
      row.createdAt.toISOString(),
    ]);
  } else if (dataset === "claims") {
    headers = [
      "claimId",
      "participantId",
      "status",
      "merchant",
      "receiptNo",
      "purchaseDate",
      "amountSatang",
      "rightsAwarded",
      "createdAt",
    ];
    const data = await prisma.claim.findMany({ orderBy: { createdAt: "asc" } });
    rows = data.map((row) => [
      row.id,
      row.participantId,
      row.status,
      row.merchant,
      row.receiptNo,
      row.purchaseDate,
      String(row.amountSatang),
      String(row.rightsAwarded),
      row.createdAt.toISOString(),
    ]);
  } else if (dataset === "coupons") {
    headers = ["couponId", "qrReference", "participantId", "claimId", "status", "issuedAt"];
    const data = await prisma.luckyDrawCoupon.findMany({ orderBy: { issuedAt: "asc" } });
    rows = data.map((row) => [
      row.id,
      row.qrReference,
      row.participantId,
      row.claimId,
      row.status,
      row.issuedAt.toISOString(),
    ]);
  } else if (dataset === "rewards") {
    headers = ["issuanceId", "skuId", "participantId", "claimId", "status", "createdAt"];
    const data = await prisma.instantRewardIssuance.findMany({ orderBy: { createdAt: "asc" } });
    rows = data.map((row) => [
      row.id,
      row.skuId,
      row.participantId,
      row.claimId,
      row.status,
      row.createdAt.toISOString(),
    ]);
  } else {
    return Response.json({ error: "Unknown dataset." }, { status: 400 });
  }

  const csv = [headers, ...rows].map((line) => line.map(csvEscape).join(",")).join("\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="aot-${dataset}.csv"`,
    },
  });
}
