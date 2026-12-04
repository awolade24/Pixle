import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { BagDrawer } from "@/components/cart/bag-drawer";
import { BagHydration } from "@/components/layout/bag-hydration";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Pixzle Couture | Considered Menswear",
    template: "%s | Pixzle Couture",
  },
  description:
    "A private atelier for the considered man. Discover tailored menswear from Pixzle Couture.",
  referrer: "no-referrer",
  openGraph: {
    title: "Pixzle Couture | Considered Menswear",
    description:
      "A private atelier for the considered man. Discover tailored menswear from Pixzle Couture.",
    type: "website",
    locale: "en_NG",
    siteName: "Pixzle Couture",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixzle Couture | Considered Menswear",
    description:
      "A private atelier for the considered man. Discover tailored menswear from Pixzle Couture.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-NG">
      <body>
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
