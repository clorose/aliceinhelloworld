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
