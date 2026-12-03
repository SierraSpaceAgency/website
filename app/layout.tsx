import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/content/site";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "900"],
});

const hkGrotesk = localFont({
  variable: "--font-hk-grotesk",
  src: "./fonts/HKGrotesk-Regular.otf",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  keywords: site.keywords,
  openGraph: {
    type: "website",
    title: site.name,
    description: site.description,
    url: site.url,
    images: "/scene/faded-sierra-mountains.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  description: site.description,
  url: site.url,
  logo: `${site.url}/scene/faded-sierra-mountains.png`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lake Tahoe",
    addressRegion: "CA",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} ${hkGrotesk.variable}`}>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
        />
      </body>
    </html>
  );
}
