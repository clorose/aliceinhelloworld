import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { format } from "date-fns";
import { getAllPosts } from "@/lib/posts";
import { OG_BASE, SITE_NAME } from "@/lib/site";
import { buildNav, categoryHref, postHref, postsUnder, seriesLabel, sortByDate } from "@/lib/blog-nav";
import { domainLabel } from "@/components/blog/CategoryMark";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { PageNav } from "@/components/blog/PageNav";

const PER_PAGE = 10;

type Props = { params: Promise<{ key?: string[] }>; searchParams: Promise<{ page?: string }> };

const titleOf = (key?: string) => (!key ? "전체 글" : key.includes("/") ? key.split("/").slice(1).join("/") : domainLabel(key));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const key = (await params).key?.map(decodeURIComponent).join("/");
  if (key && postsUnder(await getAllPosts(), key).length === 0) return {};
  const title = `${titleOf(key)} · ${SITE_NAME}`;
  const url = categoryHref(key);
  return { title, alternates: { canonical: url }, openGraph: { ...OG_BASE, type: "website", url, title, images: "/opengraph-image" }, twitter: { card: "summary_large_image", title } };
}

// Category list: /category (all), /category/ai, /category/ai/llm — ?page=N
export default async function CategoryPage({ params, searchParams }: Props) {
  const key = (await params).key?.map(decodeURIComponent).join("/");
  const posts = sortByDate(await getAllPosts());
  const nav = buildNav(posts);
  const list = postsUnder(posts, key);
  if (key && list.length === 0) notFound();

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number((await searchParams).page) || 1));

  return (
    <div className="blog-interior">
      <BlogSidebar nav={nav} activeKey={key ?? "all"} />
      <main className="min-w-0">
        <h1 className="blog-list-head">{titleOf(key)} <span>({list.length})</span></h1>
        {list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => (
          <Link key={p.id} href={postHref(p.id)} className="blog-row">
            <span className="font-mono text-[11.5px] text-ink-muted">{[seriesLabel(posts, p), format(new Date(p.frontmatter.date), "yyyy.MM.dd"), `${parseInt(p.readingTime, 10) || 1}분 읽기`].filter(Boolean).join(" · ")}</span>
            <h2>{p.frontmatter.title}</h2>
            <p>{p.frontmatter.description}</p>
          </Link>
        ))}
        <PageNav page={page} pages={pages} href={(n) => categoryHref(key, n)} />
      </main>
      <aside className="blog-toc" />
    </div>
  );
}
