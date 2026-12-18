import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/content/site";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const hkGrotesk = localFont({
  variable: "--font-hk-grotesk",
  src: [
    { path: "./fonts/HKGrotesk-Light.otf", weight: "300", style: "normal" },
    { path: "./fonts/HKGrotesk-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/HKGrotesk-Medium.otf", weight: "500", style: "normal" },
  ],
});

const preview = { url: "/scene/preview.jpg", width: 1200, height: 630, alt: site.name };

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
    images: [preview],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
    images: [preview],
  },
};

export const viewport: Viewport = {
  themeColor: "#1d1b21",
};

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  description: site.description,
  url: site.url,
  email: site.email,
  logo: `${site.url}${preview.url}`,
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
