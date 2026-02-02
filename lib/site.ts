/**
 * Public site URL, used for absolute links (sitemap, RSS, metadataBase).
 * Set NEXT_PUBLIC_SITE_URL in production; on Vercel the production domain is picked up automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "Alice in HelloWorld";
export const SITE_DESCRIPTION = "AI·개발·TRPG 글을 모아 두는 개인 블로그";

/** Shared Open Graph fields. A page-level `openGraph` replaces the root one entirely, so spread this in. */
export const OG_BASE = { siteName: SITE_NAME, locale: "ko_KR" } as const;
