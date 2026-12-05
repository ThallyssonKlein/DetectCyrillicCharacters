import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cyrillic Character Detector",
  description: "Paste a domain, link or text and find characters that imitate common letters.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
