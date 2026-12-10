import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { texts } from "@/content/texts";
import { SITE_ORIGIN, SUPPORTED_YEAR } from "@/lib/retrospective/routes";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display-face" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-face" });

export const metadata: Metadata = {
  // Base dos endereços relativos dos metadados, como a imagem do card na pré-visualização social.
  metadataBase: new URL(SITE_ORIGIN),
  title: texts.site.title(SUPPORTED_YEAR),
  description: texts.site.description(SUPPORTED_YEAR),
};

export const viewport: Viewport = {
  themeColor: "#05080a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${mono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
