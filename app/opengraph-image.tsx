import { ogCard, OG_SIZE } from "@/lib/og";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const alt = SITE_NAME;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ label: SITE_DESCRIPTION, title: SITE_NAME, footer: new URL(SITE_URL).host });
}
