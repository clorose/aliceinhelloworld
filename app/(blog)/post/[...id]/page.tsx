import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { format } from "date-fns";
import { getAllPosts } from "@/lib/posts";
import { GISCUS_THEME_BASE, OG_BASE, SITE_NAME } from "@/lib/site";
import { buildNav, callNumbers, categoryHref, neighbours, postHref, seriesOf, shelfCode, sortByDate, tagHref, type NavPost, type Series } from "@/lib/blog-nav";
import { loadPostBody } from "@/lib/post-body";
import { catStyle, domainLabel } from "@/lib/domains";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { PageNav } from "@/components/blog/PageNav";
import { PostToc, ReadPercent } from "@/components/blog/PostToc";
import { PostTools } from "@/components/blog/PostTools";
import { PostKeys } from "@/components/blog/PostKeys";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { getViews } from "@/lib/views";
import { ViewCount } from "@/components/blog/ViewCount";
import { PostComments } from "@/components/blog/PostComments";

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
  const { Body, headings, minutes } = await loadPostBody(id);
  const { title, date, tags, description } = post.frontmatter;
  const series = seriesOf(posts, post);
  const views = await getViews(id);
  const callNo = callNumbers(nav);
  const shelf = nav.findIndex((d) => d.key === post.path[0]);
  const shelfName = `제${shelf + 1}서고`;
  const domain = post.path[0];

  // Strip shows the page holding this post unless ?list=N picks another page
  const pages = Math.max(1, Math.ceil(cat.posts.length / STRIP));
  const own = Math.floor(near.index / STRIP) + 1;
  const page = Math.min(pages, Math.max(1, Number((await searchParams).list) || own));
  const rows = cat.posts.slice((page - 1) * STRIP, page * STRIP);

  return (
    <>
      <ReadingProgress />
      <PostKeys prev={near.older && postHref(near.older.id)} next={near.newer && postHref(near.newer.id)} />
      <div className="blog-interior is-post">
        <nav aria-label="서고 경로" className="blog-crumbs">
          <Link href="/">열람실 홈</Link>
          <span aria-hidden>/</span>
          <Link href={categoryHref(domain)}>{shelfCode(shelf)} · {domainLabel(domain).toUpperCase()}</Link>
          <span aria-hidden>/</span>
          <Link href={categoryHref(cat.key)}>{cat.key}</Link>
          <span aria-hidden>/</span>
          <span className="text-ink">청구기호 {callNo.get(id)}</span>
        </nav>
        <BlogSidebar nav={nav} activeKey={cat.key} />
        <main className="min-w-0">
          <details className="blog-strip" open>
            <summary className="blog-strip-head">
              <span><strong>{cat.name}</strong> 카테고리의 글 ({cat.posts.length})</span>
              <span className="blog-strip-toggle" aria-hidden />
            </summary>
            {rows.map((p) => (
              <Link key={p.id} href={postHref(p.id)} aria-current={p.id === id ? "page" : undefined} className="blog-srow">
                <span className="blog-srow-call">{callNo.get(p.id)}</span>
                <span className="truncate">{p.title}</span>
                <span className="blog-srow-date">{format(new Date(p.date), "MM.dd")}</span>
              </Link>
            ))}
            <PageNav page={page} pages={pages} label={`${cat.name} 글 목록 페이지`} href={(n) => `${postHref(id)}?list=${n}`} />
          </details>

          <article className="blog-dossier" style={catStyle(domain)}>
            <p className="blog-dossier-meta">
              <span><span className="blog-badge">열람 중</span> {shelfName} · {cat.key} · 청구기호 {callNo.get(id)}</span>
              <span>{format(new Date(date), "yyyy-MM-dd")}</span>
            </p>
            <h1 className="blog-title">{title}</h1>
            {description && <p className="blog-desc">{description}</p>}
            <div className="blog-dossier-tools">
              <PostTools />
            </div>
            {series && <SeriesBox series={series} />}
            <div className="prose-alice"><Body /></div>
            {tags && tags.length > 0 && (
              <nav aria-label="태그" className="blog-tags">
                <span className="blog-tags-label">같은 주제의 글</span>
                {tags.map((t) => <Link key={t} href={tagHref(t)}>#{t}</Link>)}
              </nav>
            )}
            {series && <SeriesFoot series={series} />}
            <p className="blog-stamp-foot">
              <span>기록 종료 · 청구기호 {callNo.get(id)} · {shelfName}</span>
            </p>
          </article>

          {(near.older || near.newer) && (
            <nav aria-label="이전 글과 다음 글" className="blog-ledger">
              <LedgerRow post={near.older} dir="← 이전 글" callNo={callNo} />
              <LedgerRow post={near.newer} dir="다음 글 →" callNo={callNo} />
            </nav>
          )}
          <PostComments themeBase={GISCUS_THEME_BASE} />
        </main>
        <aside className="blog-rail" aria-label="문서 목차와 서지 카드">
          <PostToc headings={headings} />
          <div className="blog-card">
            <p className="blog-card-top">
              <span className="blog-card-pill" style={catStyle(domain)}>{cat.key}</span>
              <span>{callNo.get(id)}</span>
            </p>
            <dl>
              <dt>입수일</dt><dd>{format(new Date(date), "yyyy-MM-dd")}</dd>
              <dt>서고</dt><dd>{shelfName} ({shelfCode(shelf)} {domainLabel(domain).toUpperCase()})</dd>
              {series && <><dt>시리즈</dt><dd>{series.name} {series.index + 1}/{series.episodes.length}</dd></>}
              <dt>열람</dt><dd>약 {minutes}분 · <ReadPercent /></dd>
              {views !== null && <><dt>조회</dt><dd className="blog-meta"><ViewCount id={id} initial={views} /></dd></>}
            </dl>
          </div>
        </aside>
      </div>
    </>
  );
}

function LedgerRow({ post, dir, callNo }: { post: NavPost | null; dir: string; callNo: Map<string, string> }) {
  if (!post) return null;
  return (
    <Link href={postHref(post.id)} className="blog-ledger-row">
      <span className="blog-ledger-dir">{dir}</span>
      <span className="blog-ledger-call">{callNo.get(post.id)}</span>
      <span className="blog-ledger-title">{post.title}</span>
    </Link>
  );
}

/** Collapsed episode list above the body: "SERIES · 2/5  name   펼치기" */
function SeriesBox({ series }: { series: Series }) {
  return (
    <details className="blog-series">
      <summary className="blog-series-head">
        <span className="blog-series-name">
          <span className="blog-series-label">SERIES · {series.index + 1} / {series.episodes.length}</span>
          <strong>{series.name}</strong>
        </span>
        <span className="blog-series-toggle" data-count={series.episodes.length} aria-hidden />
      </summary>
      <ol className="blog-series-list">
        {series.episodes.map((e, i) => (
          <li key={e.id}>
            <Link href={postHref(e.id)} aria-current={i === series.index ? "page" : undefined}>
              <span className="truncate">{i + 1}화. {e.title}</span>
              <span className="flex-shrink-0 font-mono text-[12px]">{i === series.index ? "현재 기록" : format(new Date(e.date), "yyyy-MM-dd")}</span>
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
        {series.name} <strong>{series.index + 1} / {series.episodes.length}</strong>
      </span>
      <span className="flex gap-2">
        {prev ? <Link href={postHref(prev.id)} className="blog-pill">← 이전 화</Link> : <span className="blog-pill is-disabled">← 이전 화</span>}
        {next ? <Link href={postHref(next.id)} className="blog-pill">다음 화 →</Link> : <span className="blog-pill is-disabled">다음 화 →</span>}
      </span>
    </nav>
  );
}
