import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { format } from "date-fns";
import { getAllPosts } from "@/lib/posts";
import { OG_BASE, SITE_NAME } from "@/lib/site";
import { PER_PAGE, buildNav, categoryHref, pageCount, pageSegments, postHref, postsUnder, seriesLabel, sortByDate, splitPage } from "@/lib/blog-nav";
import { domainLabel } from "@/lib/domains";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { PageNav } from "@/components/blog/PageNav";

type Props = { params: Promise<{ key?: string[] }> };

// Every list page is built at deploy time; anything else is a 404
export const dynamicParams = false;
export async function generateStaticParams() {
  const posts = await getAllPosts();
  const keys = buildNav(posts).flatMap((d) => [d.key, ...d.categories.map((c) => c.key)]);
  return [undefined, ...keys].flatMap((k) => pageSegments(k?.split("/") ?? [], postsUnder(posts, k).length)).map((key) => ({ key }));
}

async function read(params: Props["params"]) {
  const { path, page } = splitPage((await params).key);
  return { key: path.join("/") || undefined, page };
}

const titleOf = (key?: string) => (!key ? "전체 글" : key.includes("/") ? key.split("/").slice(1).join("/") : domainLabel(key));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key, page } = await read(params);
  if (key && postsUnder(await getAllPosts(), key).length === 0) return {};
  const title = `${titleOf(key)} · ${SITE_NAME}`;
  const url = categoryHref(key, page);
  return { title, alternates: { canonical: url }, openGraph: { ...OG_BASE, type: "website", url, title, images: "/opengraph-image" }, twitter: { card: "summary_large_image", title } };
}

// Category list: /category (all), /category/ai, /category/ai/llm — /page/N at the end
export default async function CategoryPage({ params }: Props) {
  const { key, page } = await read(params);
  const posts = sortByDate(await getAllPosts());
  const nav = buildNav(posts);
  const list = postsUnder(posts, key);
  const pages = pageCount(list.length);
  if ((key && list.length === 0) || page > pages) notFound();

  return (
    <div className="blog-interior">
      <BlogSidebar nav={nav} activeKey={key ?? "all"} />
      <main className="min-w-0">
        <h1 className="blog-list-head">{titleOf(key)} <span>({list.length})</span></h1>
        {list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => (
          <Link key={p.id} href={postHref(p.id)} className="blog-row">
            <span className="font-mono text-[11.5px] text-ink-muted">{[seriesLabel(posts, p), format(new Date(p.frontmatter.date), "yyyy.MM.dd")].filter(Boolean).join(" · ")}</span>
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
