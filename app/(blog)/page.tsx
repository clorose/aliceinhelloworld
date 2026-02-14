import { getAllPosts, type BlogPost } from "@/lib/posts";
import { buildNav, categoryHref, postHref, sortByDate, tagHref } from "@/lib/blog-nav";
import { domainLabel } from "@/components/blog/CategoryMark";
import { HomeShelf, type Drawer, type Meter, type ShelfPost } from "@/components/blog/HomeShelf";

// Home: a library reading room — design-proposals/home-seogo-a-1.html
const PREVIEW = 6; // posts a drawer shows on the home page
const TOP_TAGS = 10; // most used tags under the drawer

const domainOf = (p: BlogPost) => p.path[0]?.toLowerCase() ?? "";

export default async function Home() {
  const posts = sortByDate(await getAllPosts());
  const nav = buildNav(posts);
  const [featured] = posts;

  if (!featured) {
    return <main className="blog-shelf"><p className="text-ink-muted">아직 글이 없어요.</p></main>;
  }

  // Call number: domain hundreds + category number, the post's place in its category (oldest = 1),
  // and the category's first three letters — "001.9-IMG"
  const callNo = new Map<string, string>();
  nav.forEach((d, di) =>
    d.categories.forEach((c, ci) => {
      const code = String(di * 100 + ci + 1).padStart(3, "0");
      const tag = c.key.split("/").at(-1)!.slice(0, 3).toUpperCase();
      c.posts.forEach((p, pi) => callNo.set(p.id, `${code}.${c.posts.length - pi}-${tag}`));
    }),
  );

  const shelf = (p: BlogPost): ShelfPost => ({
    id: p.id,
    href: postHref(p.id),
    title: p.frontmatter.title,
    desc: p.frontmatter.description,
    date: p.frontmatter.date,
    domain: domainOf(p),
    category: p.path.join("/"),
    callNo: callNo.get(p.id) ?? "",
  });

  const code = (i: number) => String(i * 100).padStart(3, "0");
  const meters: Meter[] = nav.map((d, i) => ({ key: d.key, code: `${code(i)} ${domainLabel(d.key).toUpperCase()}`, count: d.count }));

  const drawers: Drawer[] = [
    { key: "recent", label: "최근 입수", sub: false, count: posts.length, title: "최근 입수 목록", href: categoryHref(), linkLabel: "전체 서고 목록", posts: posts.slice(1, 1 + PREVIEW).map(shelf) },
    ...nav.flatMap((d, i) => {
      const name = domainLabel(d.key).toUpperCase();
      const inDomain = posts.filter((p) => domainOf(p) === d.key);
      return [
        { key: d.key, label: `${code(i)} · ${name}`, sub: false, count: d.count, title: `${code(i)} · ${name} 서고 미리보기`, href: categoryHref(d.key), linkLabel: `${name} 서고 전체`, posts: inDomain.slice(0, PREVIEW).map(shelf) },
        ...d.categories.map((c) => ({
          key: c.key, label: `↳ ${c.key}`, sub: true, count: c.posts.length, title: `${c.key} 서랍 미리보기`, href: categoryHref(c.key), linkLabel: `${c.key} 전체`,
          posts: inDomain.filter((p) => p.path.join("/") === c.key).slice(0, PREVIEW).map(shelf),
        })),
      ];
    }),
  ];

  // Tags counted case-insensitively like the tag page (postsTagged); shown in their first spelling
  const tagCount = new Map<string, { name: string; count: number }>();
  for (const p of posts)
    for (const t of p.frontmatter.tags ?? []) {
      const e = tagCount.get(t.toLowerCase()) ?? { name: t, count: 0 };
      e.count++;
      tagCount.set(t.toLowerCase(), e);
    }
  const tags = [...tagCount.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, TOP_TAGS)
    .map((t) => ({ ...t, href: tagHref(t.name) }));

  const wing = `제${nav.findIndex((d) => d.key === domainOf(featured)) + 1}서고`;

  return (
    <main className="blog-shelf">
      <section className="shelf-masthead">
        <div>
          <p className="shelf-kicker">Personal Archive · Reading Room</p>
          <h1>Alice in HelloWorld</h1>
          <p className="shelf-sub">AI 워크플로우, 프론트엔드 개발, 그리고 TRPG 테이블 위의 기록을 청구기호별로 정리해 두는 개인 서고입니다.</p>
        </div>
        <div className="shelf-stamp" aria-label="서고 인장">
          <strong>앨리스 서고</strong>
          소장 장서 {String(posts.length).padStart(2, "0")}권<br />
          {nav.map((d) => domainLabel(d.key).toUpperCase()).join(" · ")}
        </div>
      </section>

      <HomeShelf featured={shelf(featured)} wing={wing} meters={meters} drawers={drawers} total={posts.length} tags={tags} />
    </main>
  );
}
