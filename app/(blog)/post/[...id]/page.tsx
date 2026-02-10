import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { getAllPosts } from "@/lib/posts";
import { OG_BASE, SITE_NAME } from "@/lib/site";
import { buildNav, categoryHref, neighbours, postHref, seriesOf, sortByDate, type NavPost, type Series } from "@/lib/blog-nav";
import { loadPostBody } from "@/lib/post-body";
import { domainLabel } from "@/components/blog/CategoryMark";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { PageNav } from "@/components/blog/PageNav";
import { PostToc } from "@/components/blog/PostToc";
import { PostKeys } from "@/components/blog/PostKeys";
import { ReadingProgress } from "@/components/blog/ReadingProgress";

const STRIP = 5; // rows in the top "posts in this category" strip

type Props = { params: Promise<{ id: string[] }>; searchParams: Promise<{ list?: string }> };

async function find(params: Props["params"]) {
  const id = (await params).id.map(decodeURIComponent).join("/");
  const posts = sortByDate(await getAllPosts());
  return { id, posts, post: posts.find((p) => p.id === id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await find(params);
  if (!post) return {};
  const { title, description, date, tags } = post.frontmatter;
  const url = postHref(post.id);
  return {
    title: `${title} · ${SITE_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: { ...OG_BASE, type: "article", url, title, description, publishedTime: new Date(date).toISOString(), section: post.path[0], tags, images: { url: `/og/${post.id}`, width: 1200, height: 630, alt: title } },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PostPage({ params, searchParams }: Props) {
  const { id, posts, post } = await find(params);
  if (!post) notFound();

  const nav = buildNav(posts);
  const near = neighbours(nav, id);
  // Only ai/dev/trpg are in the nav; a post in any other folder has no category to show
  if (!near) notFound();
  const cat = near.category;
  const { Body, headings } = await loadPostBody(id);
  const { title, date, tags } = post.frontmatter;
  const series = seriesOf(posts, post);

  // Strip shows the page holding this post unless ?list=N picks another page
  const pages = Math.max(1, Math.ceil(cat.posts.length / STRIP));
  const own = Math.floor(near.index / STRIP) + 1;
  const page = Math.min(pages, Math.max(1, Number((await searchParams).list) || own));
  const rows = cat.posts.slice((page - 1) * STRIP, page * STRIP);

  return (
    <>
      <ReadingProgress />
      <PostKeys prev={near.older && postHref(near.older.id)} next={near.newer && postHref(near.newer.id)} />
      <div className="blog-interior">
        <BlogSidebar nav={nav} activeKey={cat.key} />
        <main className="min-w-0">
          <details className="blog-strip" open>
            <summary className="blog-strip-head">
              <span><strong>{cat.name}</strong> 카테고리의 글 ({cat.posts.length})</span>
              <span className="blog-strip-toggle" aria-hidden />
            </summary>
            <div className="blog-strip-body">
              {rows.map((p) => (
                <Link key={p.id} href={postHref(p.id)} aria-current={p.id === id ? "page" : undefined} className="blog-srow">
                  <span className="truncate">{p.title}</span>
                  <span className="flex-shrink-0 font-mono text-[11.5px]">{format(new Date(p.date), "MM.dd")}</span>
                </Link>
              ))}
              <PageNav page={page} pages={pages} label={`${cat.name} 글 목록 페이지`} href={(n) => `${postHref(id)}?list=${n}`} />
            </div>
          </details>

          <article>
            <Link href={categoryHref(cat.key)} className="blog-crumb">{domainLabel(post.path[0])} › {cat.name} ›</Link>
            <h1 className="blog-title">{title}</h1>
            <p className="blog-meta">{format(new Date(date), "yyyy년 M월 d일", { locale: ko })} · {parseInt(post.readingTime, 10) || 1}분 읽기</p>
            {series && <SeriesBox series={series} />}
            <div className="prose-alice"><Body /></div>
            {tags && tags.length > 0 && (
              <p className="mt-10 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-ink-muted">
                {tags.map((t) => <span key={t}>#{t}</span>)}
              </p>
            )}
            {series && <SeriesFoot series={series} />}
          </article>

          <nav aria-label="이전 글과 다음 글" className="blog-bottom-nav">
            <NavLink post={near.older} dir="← 이전 글" />
            <NavLink post={near.newer} dir="다음 글 →" right />
          </nav>
        </main>
        <aside className="blog-toc">
          <PostToc headings={headings} />
        </aside>
      </div>
    </>
  );
}

function NavLink({ post, dir, right }: { post: NavPost | null; dir: string; right?: boolean }) {
  if (!post) return <span />;
  return (
    <Link href={postHref(post.id)} className={right ? "blog-bn text-right" : "blog-bn"}>
      <span className="font-mono text-[11.5px] text-ink-muted">{dir}</span>
      <strong>{post.title}</strong>
    </Link>
  );
}

/** Collapsed episode list above the body: "📚 시리즈 · name   2 / 5 · 펼치기" */
function SeriesBox({ series }: { series: Series }) {
  return (
    <details className="blog-series">
      <summary className="blog-series-head">
        <span>📚 시리즈 · {series.name}</span>
        <span className="blog-series-count">
          {series.index + 1} / {series.episodes.length}
          <span className="blog-series-toggle" aria-hidden />
        </span>
      </summary>
      <ol className="blog-series-list">
        {series.episodes.map((e, i) => (
          <li key={e.id}>
            <Link href={postHref(e.id)} aria-current={i === series.index ? "page" : undefined}>
              <span className="truncate">{i + 1}화. {e.title}</span>
              <span className="flex-shrink-0 font-mono text-[11.5px]">{format(new Date(e.date), "MM.dd")}</span>
            </Link>
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Previous / next episode under the body */
function SeriesFoot({ series }: { series: Series }) {
  const prev = series.episodes[series.index - 1];
  const next = series.episodes[series.index + 1];
  return (
    <nav aria-label="시리즈 이전 화와 다음 화" className="blog-series-foot">
      <span>
        📚 {series.name} <strong>{series.index + 1} / {series.episodes.length}</strong>
      </span>
      <span className="flex gap-2">
        {prev ? <Link href={postHref(prev.id)} className="blog-pill">← 이전 화</Link> : <span className="blog-pill is-disabled">← 이전 화</span>}
        {next ? <Link href={postHref(next.id)} className="blog-pill">다음 화 →</Link> : <span className="blog-pill is-disabled">다음 화 →</span>}
      </span>
    </nav>
  );
}
