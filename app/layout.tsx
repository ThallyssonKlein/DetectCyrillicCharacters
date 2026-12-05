import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Detector de caracteres cirílicos",
  description: "Cole um domínio, link ou texto e descubra caracteres que imitam letras comuns.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
