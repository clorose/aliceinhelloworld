import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { buildNav, categoryHref, postHref, sortByDate } from "@/lib/blog-nav";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = sortByDate(await getAllPosts());
  const latest = posts[0] ? new Date(posts[0].frontmatter.date) : new Date();
  const nav = buildNav(posts);

  return [
    { url: `${SITE_URL}/`, lastModified: latest },
    { url: `${SITE_URL}${categoryHref()}`, lastModified: latest },
    ...nav.flatMap((d) => [d.key, ...d.categories.map((c) => c.key)]).map((key) => ({ url: `${SITE_URL}${categoryHref(key)}` })),
    ...posts.map((p) => ({ url: `${SITE_URL}${postHref(p.id)}`, lastModified: new Date(p.frontmatter.date) })),
  ];
}
