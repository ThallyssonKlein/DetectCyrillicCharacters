import type { Metadata } from "next";
import { ConsentBanner } from "#components/ConsentBanner.tsx";
import { GoogleAnalyticsTag } from "#components/GoogleAnalyticsTag.tsx";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cyrillic Character Detector",
  description: "Paste a domain, link or text and find characters that imitate common letters.",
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
