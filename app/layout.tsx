import type { Metadata } from "next";
import { ConsentBanner } from "#components/ConsentBanner.tsx";
import { GoogleAnalyticsTag } from "#components/GoogleAnalyticsTag.tsx";
import "./globals.css";

const PRIMARY_HOST_URL = "https://www.glyphcheck.com";
const HOME_PATH = "/";

export const metadata: Metadata = {
  metadataBase: new URL(PRIMARY_HOST_URL),
  title: "Cyrillic Character Detector",
  description: "Paste a domain, link or text and find characters that imitate common letters.",
  alternates: { canonical: HOME_PATH },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ConsentBanner />
      </body>
      <GoogleAnalyticsTag />
    </html>
  );
}
