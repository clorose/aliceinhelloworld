import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { format } from "date-fns";
import { getAllPosts } from "@/lib/posts";
import { OG_BASE, SITE_NAME } from "@/lib/site";
import { PER_PAGE, buildNav, pageCount, pageSegments, postHref, postsTagged, seriesLabel, sortByDate, splitPage, tagHref } from "@/lib/blog-nav";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { PageNav } from "@/components/blog/PageNav";

type Props = { params: Promise<{ tag: string[] }> };

// Built at deploy time. Other spellings (/tag/react for React) are built on the first visit, then kept
export async function generateStaticParams() {
  const posts = await getAllPosts();
  const tags = new Set(posts.flatMap((p) => p.frontmatter.tags ?? []));
  return [...tags].flatMap((t) => pageSegments([t], postsTagged(posts, t).length)).map((tag) => ({ tag }));
}

async function read(params: Props["params"]) {
  const { path, page } = splitPage((await params).tag);
  return { tag: path.join("/"), page };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag, page } = await read(params);
  if (postsTagged(await getAllPosts(), tag).length === 0) return {};
  const title = `#${tag} · ${SITE_NAME}`;
  const url = tagHref(tag, page);
  return { title, alternates: { canonical: url }, openGraph: { ...OG_BASE, type: "website", url, title, images: "/opengraph-image" }, twitter: { card: "summary_large_image", title } };
}

// Tag list: /tag/React — posts with that tag, /page/N at the end
export default async function TagPage({ params }: Props) {
  const { tag, page } = await read(params);
  const posts = sortByDate(await getAllPosts());
  const list = postsTagged(posts, tag);
  const pages = pageCount(list.length);
  if (list.length === 0 || page > pages) notFound();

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
