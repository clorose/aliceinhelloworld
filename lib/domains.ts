import type { CSSProperties } from "react";

// Domains are the top-level folders of content/blog/: a new folder shows up in the blog by itself.
// This file only sets their order and display names. A folder not listed here comes after these
// (alphabetical), is labelled with its folder name and drawn in the muted ink colour.
// Colour: add --cat-<key> to :root and .dark in app/globals.css and to the reading-room line in app/(blog)/blog.css.
export const DOMAIN_ORDER = ["ai", "dev", "trpg", "log"];

const LABEL: Record<string, string> = { ai: "AI", dev: "Dev", trpg: "TRPG", log: "Log" };

/** Display name for a top-level domain ('ai' → 'AI'); other segments pass through */
export const domainLabel = (key: string) => LABEL[key.toLowerCase()] ?? key;

/** Sort domains: listed ones in DOMAIN_ORDER, then the rest alphabetically */
export function compareDomains(a: string, b: string) {
  const rank = (k: string) => (DOMAIN_ORDER.includes(k) ? DOMAIN_ORDER.indexOf(k) : DOMAIN_ORDER.length);
  return rank(a) - rank(b) || a.localeCompare(b);
}

/** Inline style that sets --cat to the domain's colour, for the blog's domain accents */
export const catStyle = (key: string) => ({ "--cat": `var(--cat-${key.toLowerCase()}, var(--ink-muted))` }) as CSSProperties;
