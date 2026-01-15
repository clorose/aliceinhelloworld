import Link from "next/link";
import { cn } from "@/lib/design-tokens";
import { categoryHref, type NavDomain } from "@/lib/blog-nav";
import { domainLabel } from "@/components/blog/CategoryMark";

/** Left category tree. activeKey: "all" | domain | category key */
function Tree({ nav, activeKey }: { nav: NavDomain[]; activeKey: string }) {
  const total = nav.reduce((n, d) => n + d.count, 0);
  const row = (active: boolean, sub?: boolean) => cn("blog-cat", sub && "is-sub", active && "is-active");
  const current = (active: boolean) => (active ? ("page" as const) : undefined);

  return (
    <>
      <p className="blog-kicker">Menu</p>
      <ul className="blog-cat-list mb-[18px]">
        <li><Link href="/" className={row(false)}><span>← 홈 (매거진)</span><span className="blog-count">HOME</span></Link></li>
        <li><Link href="/desktop" className={row(false)}><span>데스크톱 화면</span></Link></li>
      </ul>
      <p className="blog-kicker">Category</p>
      <ul className="blog-cat-list">
        <li>
          <Link href={categoryHref()} aria-current={current(activeKey === "all")} className={row(activeKey === "all")}>
            <span>전체 글</span><span className="blog-count">{total}</span>
          </Link>
        </li>
        {nav.map((d) => (
          <li key={d.key}>
            <Link href={categoryHref(d.key)} aria-current={current(activeKey === d.key)} className={row(activeKey === d.key)}>
              <span>{domainLabel(d.key)}</span><span className="blog-count">{d.count}</span>
            </Link>
            <ul className="blog-cat-list">
              {d.categories.map((c) => (
                <li key={c.key}>
                  <Link href={categoryHref(c.key)} aria-current={current(activeKey === c.key)} className={row(activeKey === c.key, true)}>
                    <span>{c.name}</span><span className="blog-count">{c.posts.length}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Sticky tree on wide screens; a collapsed "카테고리" disclosure on narrow ones */
export function BlogSidebar({ nav, activeKey }: { nav: NavDomain[]; activeKey: string }) {
  return (
    <>
      <aside className="blog-sidebar" aria-label="카테고리">
        <Tree nav={nav} activeKey={activeKey} />
      </aside>
      <details className="blog-sidebar-mobile">
        <summary>카테고리</summary>
        <Tree nav={nav} activeKey={activeKey} />
      </details>
    </>
  );
}
