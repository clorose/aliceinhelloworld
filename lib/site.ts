/**
 * Public site URL, used for absolute links (sitemap, RSS, metadataBase).
 * Set NEXT_PUBLIC_SITE_URL in production; on Vercel the production domain is picked up automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

/** Deployed site. giscus (giscus.app) loads its theme files from here: browsers block it from reading localhost,
 *  so local dev uses the deployed copies of public/giscus/*.css (edits there show after the next deploy). */
export const GISCUS_THEME_BASE = `${SITE_URL.startsWith("http://localhost") ? "https://aliceinhelloworld.vercel.app" : SITE_URL}/giscus`;

export const SITE_NAME = "Alice in HelloWorld";
export const SITE_DESCRIPTION = "AI 워크플로우부터 TRPG까지, 그때그때 남긴 기록을 모아 둔 개인 블로그";

/** Shared Open Graph fields. A page-level `openGraph` replaces the root one entirely, so spread this in. */
export const OG_BASE = { siteName: SITE_NAME, locale: "ko_KR" } as const;
