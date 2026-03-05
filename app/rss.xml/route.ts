import { getAllPosts } from "@/lib/posts";
import { postHref, sortByDate } from "@/lib/blog-nav";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

// Built at deploy time, not on every request
export const dynamic = "force-static";

const LIMIT = 20;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export async function GET() {
  const posts = sortByDate(await getAllPosts()).slice(0, LIMIT);

  const items = posts
    .map((p) => {
      const url = esc(encodeURI(`${SITE_URL}${postHref(p.id)}`));
      const categories = [p.path.join("/"), ...(p.frontmatter.tags ?? [])].map((c) => `<category>${esc(c)}</category>`).join("");
      return `<item><title>${esc(p.frontmatter.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(p.frontmatter.date).toUTCString()}</pubDate><description>${esc(p.frontmatter.description)}</description>${categories}</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE_NAME)}</title>
<link>${SITE_URL}/</link>
<description>${esc(SITE_DESCRIPTION)}</description>
<language>ko</language>
<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${posts[0] ? `<lastBuildDate>${new Date(posts[0].frontmatter.date).toUTCString()}</lastBuildDate>` : ""}
${items}
</channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
