import Link from "next/link";

/** Numbered pages with ‹ 이전 / 다음 ›; shows first, last and a window around the current page */
export function PageNav({ page, pages, href, label = "페이지" }: { page: number; pages: number; href: (n: number) => string; label?: string }) {
  if (pages <= 1) return null;
  const nums = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const list = [...nums].sort((a, b) => a - b);

  return (
    <nav aria-label={label} className="blog-pager">
      {page > 1 ? <Link href={href(page - 1)}>‹ 이전</Link> : <span aria-hidden>‹ 이전</span>}
      {list.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - list[i - 1] > 1 && <span aria-hidden>…</span>}
          {n === page ? <span aria-current="page" className="is-current">{n}</span> : <Link href={href(n)}>{n}</Link>}
        </span>
      ))}
      {page < pages ? <Link href={href(page + 1)}>다음 ›</Link> : <span aria-hidden>다음 ›</span>}
    </nav>
  );
}
