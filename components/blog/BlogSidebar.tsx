import Link from "next/link";
import { cn } from "@/lib/design-tokens";
import { categoryHref, shelfCode, type NavDomain } from "@/lib/blog-nav";
import { catStyle, domainLabel } from "@/lib/domains";

/** Category tree (design-proposals/post-seogo-gemini-3-1.html): shelf heads "000 · AI", categories under them.
 *  activeKey: "all" | domain | category key */
function Tree({ nav, activeKey }: { nav: NavDomain[]; activeKey: string }) {
  const total = nav.reduce((n, d) => n + d.count, 0);
  const current = (active: boolean) => (active ? ("page" as const) : undefined);
  const two = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      {nav.map((d, i) => (
        <div key={d.key} className="blog-tree-dom" style={catStyle(d.key)}>
          <Link href={categoryHref(d.key)} aria-current={current(activeKey === d.key)} className="blog-tree-head">
            <span>{shelfCode(i)} · {domainLabel(d.key).toUpperCase()}</span>
            <span className="blog-count">{two(d.count)}</span>
          </Link>
          {d.categories.map((c) => (
            <Link key={c.key} href={categoryHref(c.key)} aria-current={current(activeKey === c.key)} className={cn("blog-tree-cat", activeKey === c.key && "is-active")} style={{ paddingLeft: 12 + c.depth * 14 }}>
              <span className="truncate">{c.depth > 0 && "↳ "}{c.leaf}</span>
              <span className="blog-count">{c.total}</span>
            </Link>
          ))}
        </div>
      ))}
      <Link href={categoryHref()} aria-current={current(activeKey === "all")} className="blog-tree-all">
        전체 장서 목록 ({two(total)}) →
      </Link>
    </>
  );
}

/** Sticky tree on wide screens; a collapsed "카테고리" disclosure on narrow ones */
export function BlogSidebar({ nav, activeKey }: { nav: NavDomain[]; activeKey: string }) {
  return (
    <>
      <nav className="blog-sidebar" aria-label="카테고리">
        <Tree nav={nav} activeKey={activeKey} />
      </nav>
      <details className="blog-sidebar-mobile">
        <summary>카테고리</summary>
        <Tree nav={nav} activeKey={activeKey} />
      </details>
    </>
  );
}
