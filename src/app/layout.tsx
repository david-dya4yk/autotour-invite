import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import type { JSX } from "react";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700", "800", "900"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500"],
});

const SITE_URL = process.env["NEXT_PUBLIC_SITE_URL"] ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "AUTOTOUR: BRAND NEW DAY — запрошення",
  description:
    "Запрошуємо тебе стати частиною особливого вечора — презентації нового обличчя AUTO TOUR. 22.12 · 19:00 · Кінотеатр STARMAX.",
  openGraph: {
    type: "website",
    locale: "uk_UA",
    title: "AUTOTOUR: BRAND NEW DAY — запрошення",
    description: "Одна епоха завершується. Інша починається. 22.12 · 19:00 · STARMAX.",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">): JSX.Element {
  return (
    <html lang="uk" className={`${inter.variable} ${robotoMono.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
