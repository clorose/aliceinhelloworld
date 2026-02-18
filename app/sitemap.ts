import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { buildNav, categoryHref, postHref, sortByDate, tagHref } from "@/lib/blog-nav";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = sortByDate(await getAllPosts());
  const latest = posts[0] ? new Date(posts[0].frontmatter.date) : new Date();
  const nav = buildNav(posts);
  // One entry per tag (case ignored, like the tag page); posts are newest first, so the first hit is its latest post
  const tags = new Map<string, { tag: string; date: Date }>();
  for (const p of posts) for (const t of p.frontmatter.tags ?? []) {
    if (!tags.has(t.toLowerCase())) tags.set(t.toLowerCase(), { tag: t, date: new Date(p.frontmatter.date) });
  }

  return [
    { url: `${SITE_URL}/`, lastModified: latest },
    { url: `${SITE_URL}${categoryHref()}`, lastModified: latest },
    ...nav.flatMap((d) => [d.key, ...d.categories.map((c) => c.key)]).map((key) => ({ url: `${SITE_URL}${categoryHref(key)}` })),
    ...posts.map((p) => ({ url: `${SITE_URL}${postHref(p.id)}`, lastModified: new Date(p.frontmatter.date) })),
    ...[...tags.values()].map(({ tag, date }) => ({ url: `${SITE_URL}${tagHref(tag)}`, lastModified: date })),
  ];
}
