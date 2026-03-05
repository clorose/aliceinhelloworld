import type { BlogPost } from "@/lib/posts";
import { compareDomains } from "@/lib/domains";

// Blog navigation model: domain → category (full folder path) → posts (newest first).

export interface NavPost {
  id: string;
  title: string;
  date: string;
}

export interface NavCategory {
  key: string; // 'trpg/scenarios/component'
  name: string; // 'scenarios/component'
  leaf: string; // 'component' — last folder, shown indented under its parent
  depth: number; // 0 = directly under the domain
  total: number; // posts in this folder and its subfolders
  posts: NavPost[]; // posts directly in this folder
}

export interface NavDomain {
  key: string; // 'ai'
  count: number;
  categories: NavCategory[];
}

export const postHref = (id: string) => `/post/${id}`;

// Lists are paged in the path (/category/ai/page/2), not in ?page=N, so every page can be static
export const PER_PAGE = 10;
const pagePath = (page: number) => (page > 1 ? `/page/${page}` : "");
export const categoryHref = (key?: string, page = 1) => `/category${key ? `/${key}` : ""}${pagePath(page)}`;
export const tagHref = (tag: string, page = 1) => `/tag/${encodeURIComponent(tag)}${pagePath(page)}`;

export const pageCount = (total: number) => Math.max(1, Math.ceil(total / PER_PAGE));

/** Route segments of every page of a list: [...base], [...base, "page", "2"], … */
export const pageSegments = (base: string[], total: number) =>
  Array.from({ length: pageCount(total) }, (_, i) => (i === 0 ? base : [...base, "page", String(i + 1)]));

/** Split route segments back into the list's own path and its page (page 1 has no suffix) */
export function splitPage(segments: string[] = []) {
  const path = segments.map(decodeURIComponent);
  const n = path.at(-2) === "page" && /^([2-9]|[1-9]\d+)$/.test(path.at(-1)!) ? Number(path.at(-1)) : 1;
  return { path: n > 1 ? path.slice(0, -2) : path, page: n };
}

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
    // every folder on the way down is a category, so a subfolder always sits under its parent
    for (let n = 2; n <= p.path.length; n++) {
      const key = p.path.slice(0, n).join("/");
      if (!cats.has(key)) cats.set(key, { key, name: p.path.slice(1, n).join("/"), leaf: p.path[n - 1], depth: n - 2, total: 0, posts: [] });
      cats.get(key)!.total++;
    }
    if (p.path.length < 2) continue;
    cats.get(p.path.join("/"))!.posts.push({ id: p.id, title: p.frontmatter.title, date: p.frontmatter.date });
  }

  return [...domains.keys()].sort(compareDomains).map((d) => {
    const categories = [...domains.get(d)!.values()]
      .map((c) => ({ ...c, posts: [...c.posts].sort(byDateDesc) }))
      .sort((a, b) => comparePaths(a.name, b.name));
    return { key: d, count: categories.reduce((n, c) => n + c.posts.length, 0), categories };
  });
}

/** Folder order: segment by segment, so a parent comes right before its subfolders */
function comparePaths(a: string, b: string) {
  const x = a.split("/"), y = b.split("/");
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i].localeCompare(y[i]);
  return x.length - y.length;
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

/** Search: every word must match the title, description, tags, category path or body (case ignored);
 *  a word starting with # must be one of the post's tags. Posts that need their body to match come last.
 *  `bodies`: post id → lowercase body text (lib/post-text.ts). */
export function searchPosts(posts: BlogPost[], query: string, bodies: Map<string, string>) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const top: BlogPost[] = [], rest: BlogPost[] = [];
  for (const p of posts) {
    const tags = (p.frontmatter.tags ?? []).map((t) => t.toLowerCase());
    const head = [p.frontmatter.title, p.frontmatter.description, ...tags, p.path.join("/")].join(" ").toLowerCase();
    const inHead = (w: string) => (w.startsWith("#") && w.length > 1 ? tags.includes(w.slice(1)) : head.includes(w));
    const inBody = (w: string) => !(w.startsWith("#") && w.length > 1) && !!bodies.get(p.id)?.includes(w);
    if (words.every(inHead)) top.push(p);
    else if (words.every((w) => inHead(w) || inBody(w))) rest.push(p);
  }
  return [...top, ...rest];
}

export const searchHref = (q: string, page = 1) => `/search?q=${encodeURIComponent(q)}${page > 1 ? `&page=${page}` : ""}`;

/** Posts carrying this tag (whole tag, case ignored) */
export function postsTagged(posts: BlogPost[], tag: string) {
  const t = tag.toLowerCase();
  return posts.filter((p) => p.frontmatter.tags?.some((x) => x.toLowerCase() === t));
}
