import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { format } from "date-fns";
import { getAllPosts } from "@/lib/posts";
import { OG_BASE, SITE_NAME } from "@/lib/site";
import { buildNav, postHref, postsTagged, seriesLabel, sortByDate, tagHref } from "@/lib/blog-nav";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { PageNav } from "@/components/blog/PageNav";

const PER_PAGE = 10;

type Props = { params: Promise<{ tag: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = decodeURIComponent((await params).tag);
  if (postsTagged(await getAllPosts(), tag).length === 0) return {};
  const title = `#${tag} · ${SITE_NAME}`;
  const url = tagHref(tag);
  return { title, alternates: { canonical: url }, openGraph: { ...OG_BASE, type: "website", url, title, images: "/opengraph-image" }, twitter: { card: "summary_large_image", title } };
}

// Tag list: /tag/React — posts with that tag, ?page=N
export default async function TagPage({ params, searchParams }: Props) {
  const tag = decodeURIComponent((await params).tag);
  const posts = sortByDate(await getAllPosts());
  const list = postsTagged(posts, tag);
  if (list.length === 0) notFound();

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number((await searchParams).page) || 1));

  return (
    <div className="blog-interior">
      <BlogSidebar nav={buildNav(posts)} activeKey="" />
      <main className="min-w-0">
        <h1 className="blog-list-head">#{tag} <span>({list.length})</span></h1>
        {list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => (
          <Link key={p.id} href={postHref(p.id)} className="blog-row">
            <span className="font-mono text-[11.5px] text-ink-muted">{[seriesLabel(posts, p), format(new Date(p.frontmatter.date), "yyyy.MM.dd")].filter(Boolean).join(" · ")}</span>
            <h2>{p.frontmatter.title}</h2>
            <p>{p.frontmatter.description}</p>
          </Link>
        ))}
        <PageNav page={page} pages={pages} href={(n) => tagHref(tag, n)} />
      </main>
      <aside className="blog-toc" />
    </div>
  );
}
