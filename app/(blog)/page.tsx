import Link from "next/link";
import { format } from "date-fns";
import { getAllPosts } from "@/lib/posts";
import { buildNav, categoryHref, postHref, sortByDate } from "@/lib/blog-nav";
import { domainLabel } from "@/components/blog/CategoryMark";

const date = (d: string) => format(new Date(d), "yyyy.MM.dd");
const where = (path: string[]) => [domainLabel(path[0]), ...path.slice(1)].join(" / ");

// Home: magazine without a sidebar — featured post, latest posts, one shelf per domain.
export default async function Home() {
  const posts = sortByDate(await getAllPosts());
  const nav = buildNav(posts);
  const [featured, ...rest] = posts;
  const latest = rest.slice(0, 4);

  if (!featured) {
    return <main className="blog-home"><p className="text-ink-muted">아직 글이 없어요.</p></main>;
  }

  return (
    <main className="blog-home">
      <div className="blog-home-top">
        <Link href={postHref(featured.id)} className="blog-feature">
          <div>
            <span className="blog-kicker is-accent">Featured · 대표 글</span>
            <h1>{featured.frontmatter.title}</h1>
            <p>{featured.frontmatter.description}</p>
          </div>
          <span className="font-mono text-[12px] font-semibold text-link">
            {date(featured.frontmatter.date)} · {parseInt(featured.readingTime, 10) || 1} MIN READ →
          </span>
        </Link>

        <section aria-labelledby="latest">
          <div className="mb-2.5 flex items-baseline justify-between">
            <h2 id="latest" className="blog-kicker">Latest posts · 최근 글</h2>
            <Link href={categoryHref()} className="text-[12.5px] text-ink-muted hover:text-link">전체 글 {posts.length} ›</Link>
          </div>
          {latest.map((p, i) => (
            <Link key={p.id} href={postHref(p.id)} className="blog-mini">
              <span className={`font-mono text-[11.5px] ${i === 0 ? "text-link" : "text-ink-muted"}`}>
                {where(p.path)} · {date(p.frontmatter.date)}
              </span>
              <h3>{p.frontmatter.title}</h3>
            </Link>
          ))}
        </section>
      </div>

      <h2 className="blog-kicker">Browse by topic · 주제별 서가</h2>
      <div className="blog-domains">
        {nav.map((d) => (
          <Link key={d.key} href={categoryHref(d.key)} className="blog-dom">
            <div className="blog-dom-head"><h3>{domainLabel(d.key)}</h3><span>{d.count} →</span></div>
            <ul>
              {posts.filter((p) => p.path[0]?.toLowerCase() === d.key).slice(0, 2).map((p) => <li key={p.id}>• {p.frontmatter.title}</li>)}
            </ul>
          </Link>
        ))}
      </div>
    </main>
  );
}
