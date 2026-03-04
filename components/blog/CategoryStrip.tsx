"use client";

import { useState } from "react";
import Link from "next/link";
import { postHref } from "@/lib/blog-nav";
import { PageNav } from "@/components/blog/PageNav";

const ROWS = 5;

export interface StripRow {
  id: string;
  title: string;
  date: string; // already formatted, "MM.dd"
  callNo?: string;
}

/** "Posts in this category" above a post. Starts on the page holding this post; paged in the browser so the post page stays static */
export function CategoryStrip({ id, name, rows }: { id: string; name: string; rows: StripRow[] }) {
  const pages = Math.max(1, Math.ceil(rows.length / ROWS));
  const [page, setPage] = useState(Math.floor(rows.findIndex((r) => r.id === id) / ROWS) + 1);

  return (
    <details className="blog-strip" open>
      <summary className="blog-strip-head">
        <span><strong>{name}</strong> 카테고리의 글 ({rows.length})</span>
        <span className="blog-strip-toggle" aria-hidden />
      </summary>
      {rows.slice((page - 1) * ROWS, page * ROWS).map((p) => (
        <Link key={p.id} href={postHref(p.id)} aria-current={p.id === id ? "page" : undefined} className="blog-srow">
          <span className="blog-srow-call">{p.callNo}</span>
          <span className="truncate">{p.title}</span>
          <span className="blog-srow-date">{p.date}</span>
        </Link>
      ))}
      <PageNav page={page} pages={pages} label={`${name} 글 목록 페이지`} onPage={setPage} />
    </details>
  );
}
