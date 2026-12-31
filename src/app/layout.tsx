import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";

import { Maaling } from "@/components/Maaling";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { assets } from "@/lib/assets";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} – ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: `${site.name} – ${site.tagline}`,
    description: site.description,
    images: [{ url: assets.ogImage, width: 1200, height: 630, alt: "Få ideen din sett – KI-startsiden" }],
  },
  twitter: { card: "summary_large_image", images: [assets.ogImage] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#070b12",
  colorScheme: "dark",
};

// Før første tegning: merk at JS kjører, så tekst som skal animeres kan skjules.
// Sikkerhetsnett: vis alt etter 2,5 s hvis animasjonene av en eller annen grunn ikke starter.
const bootScript = `document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.add('reveal-all')},2500);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nb" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="grain min-h-screen">
        <SmoothScroll>
          <SiteHeader />
          <main id="innhold">{children}</main>
          <SiteFooter />
        </SmoothScroll>
        {site.cfBeaconToken && <Maaling token={site.cfBeaconToken} />}
      </body>
    </html>
  );
}
