import Link from "next/link";
import type { Metadata } from "next";
import { format } from "date-fns";
import { getAllPosts } from "@/lib/posts";
import { loadPostTexts } from "@/lib/post-text";
import { SITE_NAME } from "@/lib/site";
import { PER_PAGE, buildNav, pageCount, postHref, searchHref, searchPosts, seriesLabel, sortByDate } from "@/lib/blog-nav";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { PageNav } from "@/components/blog/PageNav";

type Props = { searchParams: Promise<{ q?: string; page?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = ((await searchParams).q ?? "").trim();
  // Result pages are not worth indexing
  return { title: q ? `"${q}" 검색 · ${SITE_NAME}` : `검색 · ${SITE_NAME}`, robots: { index: false } };
}

// Search: /search?q=comfyui — a GET form, results listed like a tag page, ?page=N
export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const posts = sortByDate(await getAllPosts());
  const list = q ? searchPosts(posts, q, await loadPostTexts(posts)) : [];
  const pages = pageCount(list.length);
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));

  return (
    <div className="blog-interior">
      <BlogSidebar nav={buildNav(posts)} activeKey="" />
      <main className="min-w-0">
        <form action="/search" role="search" className="blog-search">
          <label htmlFor="search-q" className="blog-search-label">서고 검색</label>
          <div className="blog-search-row">
            <input id="search-q" name="q" type="search" defaultValue={q} autoFocus placeholder="제목, 본문, 태그 (#태그로 태그만)" className="blog-search-input" />
            <button type="submit" className="blog-search-btn">찾기</button>
          </div>
        </form>
        {q && <h1 className="blog-list-head">&ldquo;{q}&rdquo; <span>({list.length})</span></h1>}
        {q && list.length === 0 && <p className="blog-search-empty">찾는 글이 없어요. 낱말을 줄이거나 다른 낱말로 찾아보세요.</p>}
        {list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => (
          <Link key={p.id} href={postHref(p.id)} className="blog-row">
            <span className="font-mono text-[12px] text-ink-muted">{[p.path.join("/"), seriesLabel(posts, p), format(new Date(p.frontmatter.date), "yyyy.MM.dd")].filter(Boolean).join(" · ")}</span>
            <h2>{p.frontmatter.title}</h2>
            <p>{p.frontmatter.description}</p>
          </Link>
        ))}
        <PageNav page={page} pages={pages} href={(n) => searchHref(q, n)} />
      </main>
      <aside className="blog-toc" />
    </div>
  );
}
