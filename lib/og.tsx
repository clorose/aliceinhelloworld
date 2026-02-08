import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Noto Serif KR bold, only the glyphs in `text` (Google Fonts `text=` subset).
 * Without a User-Agent Google serves TrueType, which next/og can read (it can't read woff2).
 */
async function loadSerif(text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!src) throw new Error("Noto Serif KR: no TrueType source in Google Fonts CSS");
  const res = await fetch(src);
  if (!res.ok) throw new Error(`Noto Serif KR: HTTP ${res.status}`);
  return res.arrayBuffer();
}

/** Link-preview card in the sepia blog palette: small label, serif title, footer (site name by default). */
export async function ogCard({ label, title, footer = SITE_NAME }: { label: string; title: string; footer?: string }) {
  const font = await loadSerif(label + title + footer);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f6f1e7",
          color: "#221c16",
          fontFamily: "Noto Serif KR",
          borderTop: "14px solid #115e59",
        }}
      >
        <div style={{ fontSize: 30, color: "#115e59" }}>{label}</div>
        <div style={{ fontSize: title.length > 28 ? 60 : 72, lineHeight: 1.3, letterSpacing: "-0.02em" }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 28, color: "#75695b" }}>
          <div style={{ width: 48, height: 2, background: "#75695b" }} />
          {footer}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Noto Serif KR", data: font, weight: 700, style: "normal" }] },
  );
}
