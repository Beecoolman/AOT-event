import type { Metadata } from "next";
import { headers } from "next/headers";
import { Kanit } from "next/font/google";
import "@/styles/globals.css";

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const title = "A WONDERFUL JOURNEY DRIVEN by Suvarnabhumi Airport | AOT Co-Marketing 2569";
  const description = "SHOP. SMILE. FIND MORE. ช้อปสนุก สุขคูณสอง ลงทะเบียน รับ Participant ID และส่งข้อมูลใบเสร็จเพื่อรับสิทธิ์ ณ ท่าอากาศยานสุวรรณภูมิ";
  return {
    metadataBase: new URL(origin),
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: `${origin}/og-campaign.jpg`, width: 1200, height: 630, alt: "20th Anniversary of Suvarnabhumi Airport, with a Mercedes-Benz CLA in front of the Earth at night" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${origin}/og-campaign.jpg`] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th" className={kanit.variable}>
      <body>{children}</body>
    </html>
  );
}
