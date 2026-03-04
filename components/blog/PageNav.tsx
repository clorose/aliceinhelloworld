import type { ReactNode } from "react";
import Link from "next/link";

type Props = { page: number; pages: number; label?: string } & (
  | { href: (n: number) => string; onPage?: never } // each page has its own address
  | { onPage: (n: number) => void; href?: never } // paged in place (client components)
);

/** Numbered pages with ‹ 이전 / 다음 ›; shows first, last and a window around the current page */
export function PageNav({ page, pages, href, onPage, label = "페이지" }: Props) {
  if (pages <= 1) return null;
  const nums = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const list = [...nums].sort((a, b) => a - b);
  const to = (n: number, text: ReactNode) =>
    href ? <Link href={href(n)}>{text}</Link> : <button type="button" onClick={() => onPage(n)}>{text}</button>;

  return (
    <nav aria-label={label} className="blog-pager">
      {page > 1 ? to(page - 1, "‹ 이전") : <span aria-hidden>‹ 이전</span>}
      {list.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - list[i - 1] > 1 && <span aria-hidden>…</span>}
          {n === page ? <span aria-current="page" className="is-current">{n}</span> : to(n, n)}
        </span>
      ))}
      {page < pages ? to(page + 1, "다음 ›") : <span aria-hidden>다음 ›</span>}
    </nav>
  );
}
