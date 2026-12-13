import type { Metadata } from "next";
import { ConsentBanner } from "#components/ConsentBanner.tsx";
import { GoogleAnalyticsTag } from "#components/GoogleAnalyticsTag.tsx";
import { SiteFooter } from "#components/SiteFooter.tsx";
import { PRIMARY_HOST_URL, SITE_DESCRIPTION, SITE_TITLE } from "#lib/siteMetadata.ts";
import "./globals.css";

const HOME_PATH = "/";
const SOCIAL_CARD_TYPE = "summary_large_image";

export const metadata: Metadata = {
  metadataBase: new URL(PRIMARY_HOST_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: HOME_PATH },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: HOME_PATH,
    siteName: SITE_TITLE,
    type: "website",
  },
  twitter: { card: SOCIAL_CARD_TYPE, title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SiteFooter />
        <ConsentBanner />
      </body>
      <GoogleAnalyticsTag />
    </html>
  );
}
