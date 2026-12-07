import type { Metadata, Viewport } from "next";
import { Allura, Cormorant_Garamond, DM_Sans, Manrope } from "next/font/google";
import { MotionProvider } from "@/components/animations/motion-provider";
import { SITE } from "@/config/site";
import { getSettings } from "@/services/content";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-manrope", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-dm-sans", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["600"], variable: "--font-cormorant", display: "swap" });
const allura = Allura({ subsets: ["latin"], weight: "400", variable: "--font-allura", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.seoSettings.title || SITE.seoTitle;
  const description = s.seoSettings.description || SITE.description;
  return {
    metadataBase: new URL(SITE.url),
    title: { default: title, template: `%s | ${SITE.shortName} Cleaning Services` },
    description,
    applicationName: s.businessName,
    alternates: { canonical: "/" },
    icons: s.favicon ? { icon: s.favicon } : undefined,
    openGraph: { type: "website", siteName: s.businessName, title, description, url: "/", images: [{ url: s.seoSettings.shareImage || "/images/hero/hero-team.webp" }] },
    twitter: { card: "summary_large_image", title, description, images: [s.seoSettings.shareImage || "/images/hero/hero-team.webp"] },
  };
}

export const viewport: Viewport = { themeColor: "#073D26", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${dmSans.variable} ${cormorant.variable} ${allura.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
