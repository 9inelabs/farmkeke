import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { headers } from "next/headers";
import { AreaPicker } from "@/components/area/AreaPicker";
import { SessionKeeper } from "@/components/account/SessionKeeper";
import { MiniCart } from "@/components/cart/MiniCart";
import { Providers } from "@/components/providers/Providers";
import { ConnectionStatus } from "@/components/system/ConnectionStatus";
import { CookieBanner } from "@/components/system/CookieBanner";
import { MaintenanceGate } from "@/components/system/MaintenanceGate";
import { SiteOnly } from "@/components/system/SiteOnly";
import { SITE_URL } from "@/lib/siteUrl";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Audit WEB-04: every page's canonical address is its own path on the main
  // site address (https://farmkeke.com); pages with their own canonical keep it.
  alternates: { canonical: "./" },
  title: {
    default: "Farmkeke · From the farm directly to your home",
    template: "%s · Farmkeke",
  },
  description:
    "Buy fresh produce straight from verified Nigerian farmers. Delivery or pickup, and you pay only once the farm accepts your order.",
  applicationName: "Farmkeke",
  openGraph: {
    type: "website",
    siteName: "Farmkeke",
    locale: "en_NG",
  },
  // The share picture is app/opengraph-image.tsx
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1E3B16",
  width: "device-width",
  initialScale: 1,
};

// Audit SEC-09 (strict script policy, src/proxy.ts): each request carries a
// fresh nonce that Next.js adds to its scripts, which only works when the page
// is rendered for that request, not prerendered at build time. Reading the
// request here makes every page render per request; `instant = false` lets
// this layout wait for the request instead of shipping a prerendered shell.
// Data marked "use cache" (shop listings, the footer) stays cached.
export const instant = false;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await headers();
  return (
    <html lang="en-NG" className={`${inter.variable} ${jakarta.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only-focusable fixed top-3 left-3 z-[100] rounded-xl bg-forest px-4 py-3 font-semibold text-white"
        >
          Skip to main content
        </a>
        <Providers>
          {children}
          <SiteOnly>
            <MiniCart />
            <AreaPicker />
            <CookieBanner />
            <MaintenanceGate />
          </SiteOnly>
          <ConnectionStatus />
          <SessionKeeper />
        </Providers>
      </body>
    </html>
  );
}
