import type { BlogPost } from "@/lib/posts";

// Blog navigation model: domain → category (full folder path) → posts (newest first).

export interface NavPost {
  id: string;
  title: string;
  date: string;
}

export interface NavCategory {
  key: string; // 'ai/llm'
  name: string; // 'llm'
  posts: NavPost[];
}

export interface NavDomain {
  key: string; // 'ai'
  count: number;
  categories: NavCategory[];
}

export const DOMAINS = ["ai", "dev", "trpg"] as const;

export const postHref = (id: string) => `/post/${id}`;
export const categoryHref = (key?: string, page = 1) =>
  `/category${key ? `/${key}` : ""}${page > 1 ? `?page=${page}` : ""}`;

export const tagHref = (tag: string, page = 1) => `/tag/${encodeURIComponent(tag)}${page > 1 ? `?page=${page}` : ""}`;

const byDateDesc = (a: { date: string }, b: { date: string }) => new Date(b.date).getTime() - new Date(a.date).getTime();

export function sortByDate(posts: BlogPost[]) {
  return [...posts].sort((a, b) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime());
}

export function buildNav(posts: BlogPost[]): NavDomain[] {
  const domains = new Map<string, Map<string, NavCategory>>();

  for (const p of posts) {
    const domain = p.path[0]?.toLowerCase();
    if (!domain) continue;
    const cats = domains.get(domain) ?? new Map<string, NavCategory>();
    domains.set(domain, cats);
    const key = p.path.join("/");
    const cat = cats.get(key) ?? { key, name: p.path.slice(1).join("/") || p.path[0], posts: [] };
    cats.set(key, cat);
    cat.posts.push({ id: p.id, title: p.frontmatter.title, date: p.frontmatter.date });
  }

  return DOMAINS.filter((d) => domains.has(d)).map((d) => {
    const categories = [...domains.get(d)!.values()]
      .map((c) => ({ ...c, posts: [...c.posts].sort(byDateDesc) }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return { key: d, count: categories.reduce((n, c) => n + c.posts.length, 0), categories };
  });
}

/** Shelf number of the i-th domain in the nav: 000, 100, 200 */
export const shelfCode = (i: number) => String(i * 100).padStart(3, "0");

/** Call number of every post: domain hundreds + category number, the post's place in its category
 *  (oldest = 1) and the category's first three letters — "001.9-IMG" */
export function callNumbers(nav: NavDomain[]) {
  const callNo = new Map<string, string>();
  nav.forEach((d, di) =>
    d.categories.forEach((c, ci) => {
      const code = String(di * 100 + ci + 1).padStart(3, "0");
      const tag = c.key.split("/").at(-1)!.slice(0, 3).toUpperCase();
      c.posts.forEach((p, pi) => callNo.set(p.id, `${code}.${c.posts.length - pi}-${tag}`));
    }),
  );
  return callNo;
}

/** Older / newer neighbours within the same category */
export function neighbours(nav: NavDomain[], postId: string) {
  for (const d of nav) {
    for (const c of d.categories) {
      const i = c.posts.findIndex((p) => p.id === postId);
      if (i === -1) continue;
      return { category: c, older: c.posts[i + 1] ?? null, newer: c.posts[i - 1] ?? null, index: i };
    }
  }
  return null;
}

/** Posts under a domain or category key ('ai', 'ai/llm'); all posts when key is empty */
export function postsUnder(posts: BlogPost[], key?: string) {
  if (!key) return posts;
  return posts.filter((p) => `${p.path.join("/")}/`.startsWith(`${key}/`));
}

export interface Series {
  name: string;
  episodes: NavPost[]; // oldest first
  index: number; // this post's position in episodes
}

/** The series a post belongs to (frontmatter `series`), episodes ordered by date then id. */
export function seriesOf(posts: BlogPost[], post: BlogPost): Series | null {
  const name = post.frontmatter.series;
  if (!name) return null;
  const episodes = posts
    .filter((p) => p.frontmatter.series === name)
    .map((p) => ({ id: p.id, title: p.frontmatter.title, date: p.frontmatter.date }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime() || a.id.localeCompare(b.id));
  return { name, episodes, index: episodes.findIndex((e) => e.id === post.id) };
}

/** "📚 경성 크툴루 · 2화" for list rows, or null */
export function seriesLabel(posts: BlogPost[], post: BlogPost): string | null {
  const s = seriesOf(posts, post);
  return s && `📚 ${s.name} · ${s.index + 1}화`;
}

/** Search: every word must match the title, description, tags or category path (case ignored);
 *  a word starting with # must be one of the post's tags. */
export function searchPosts(posts: BlogPost[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return posts.filter((p) => {
    const tags = (p.frontmatter.tags ?? []).map((t) => t.toLowerCase());
    const text = [p.frontmatter.title, p.frontmatter.description, ...tags, p.path.join("/")].join(" ").toLowerCase();
    return words.every((w) => (w.startsWith("#") && w.length > 1 ? tags.includes(w.slice(1)) : text.includes(w)));
  });
}

export const searchHref = (q: string, page = 1) => `/search?q=${encodeURIComponent(q)}${page > 1 ? `&page=${page}` : ""}`;

/** Posts carrying this tag (whole tag, case ignored) */
export function postsTagged(posts: BlogPost[], tag: string) {
  const t = tag.toLowerCase();
  return posts.filter((p) => p.frontmatter.tags?.some((x) => x.toLowerCase() === t));
}
