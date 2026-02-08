// path: ~/02_Dev/aliceinhelloworld/app/layout.tsx

import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { BODY_FONT_SCRIPT } from "@/lib/body-font";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { OG_BASE, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Pretendard Regular Subset only (267KB, 한글 포함)
// Bold 등은 시스템 폰트로 fallback
const pretendard = localFont({
  src: "../public/fonts/Pretendard-Regular.subset.woff2",
  variable: "--font-pretendard",
  weight: "400",
  display: "swap",
});

// Hack 폰트
const hack = localFont({
  src: [
    {
      path: "../public/fonts/hack-regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/hack-bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../public/fonts/hack-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../public/fonts/hack-bolditalic.woff2",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-hack",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  alternates: { types: { "application/rss+xml": [{ url: "/rss.xml", title: SITE_NAME }] } },
  openGraph: { ...OG_BASE, type: "website", url: "/", title: SITE_NAME, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: SITE_DESCRIPTION },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${pretendard.variable} ${hack.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <Script id="body-font" strategy="beforeInteractive">{BODY_FONT_SCRIPT}</Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
