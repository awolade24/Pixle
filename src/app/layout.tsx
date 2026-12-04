import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { BagDrawer } from "@/components/cart/bag-drawer";
import { BagHydration } from "@/components/layout/bag-hydration";
import { DemoNotice } from "@/components/layout/demo-notice";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { isDemoMode } from "@/server/demo-mode";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "./globals.css";

const siteUrl = process.env.SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pixzle Couture | Considered Menswear",
    template: "%s | Pixzle Couture",
  },
  description:
    "A private atelier for the considered man. Discover tailored menswear from Pixzle Couture.",
  referrer: "no-referrer",
  robots: isDemoMode()
    ? { index: false, follow: false, googleBot: { index: false, follow: false } }
    : undefined,
  openGraph: {
    title: "Pixzle Couture | Considered Menswear",
    description:
      "A private atelier for the considered man. Discover tailored menswear from Pixzle Couture.",
    type: "website",
    locale: "en_NG",
    siteName: "Pixzle Couture",
    url: "/",
    images: [
      {
        url: "/brand/og/pixzle-couture.png",
        width: 1200,
        height: 630,
        alt: "Pixzle Couture",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixzle Couture | Considered Menswear",
    description:
      "A private atelier for the considered man. Discover tailored menswear from Pixzle Couture.",
    images: ["/brand/og/pixzle-couture.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Pixzle Couture",
    url: siteUrl,
    logo: new URL("/brand/logo/pixzle-logo-lockup-noir.svg", siteUrl).toString(),
    description: "A private atelier for the considered man.",
  };
  return (
    <html lang="en-NG">
      <head>
        {isDemoMode() && <meta name="robots" content="noindex, nofollow" />}
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
          }}
          type="application/ld+json"
        />
        <DemoNotice enabled={isDemoMode()} />
        <AnnouncementBar />
        <BagHydration />
        <Header />
        <main>{children}</main>
        <Footer />
        <BagDrawer />
      </body>
    </html>
  );
}
