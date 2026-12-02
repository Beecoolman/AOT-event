import type { Metadata } from "next";
import { headers } from "next/headers";
import { Montserrat, Prompt } from "next/font/google";
import "@/styles/globals.css";

const prompt = Prompt({
  variable: "--font-prompt",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const title = "THE WONDER IN MOTION | AOT Co-Marketing 2569";
  const description = "มหัศจรรย์แห่งการเดินทาง — SHOP. SMILE. FIND MORE. ช้อปสนุก สุขคูณสอง ลงทะเบียน รับ Participant ID และส่งข้อมูลใบเสร็จเพื่อรับสิทธิ์ ณ ท่าอากาศยานสุวรรณภูมิ";
  return {
    metadataBase: new URL(origin),
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: `${origin}/campaign-bg-earth-black-v1.png?v=1`, width: 1672, height: 941, alt: "THE WONDER IN MOTION with a black Mercedes-Benz CLA 250+ Electric, motion ribbons, and Suvarnabhumi Airport" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${origin}/campaign-bg-earth-black-v1.png?v=1`] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className={`${prompt.variable} ${montserrat.variable}`}>{children}</body>
    </html>
  );
}
