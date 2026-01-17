"use client";

import Link from "next/link";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Check, Link2, SquareArrowOutUpRight } from "lucide-react";
import { BlogPost } from "@/lib/posts";
import { POST_MAP } from "@/lib/post-map";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { CategoryMark } from "@/components/blog/CategoryMark";
import { readingLabel } from "@/components/blog/PostListItem";

interface PostReaderProps {
  post: BlogPost;
  posts: BlogPost[];
  onTagClick: (tag: string) => void;
  onNavigatePost?: (post: BlogPost) => void;
}

const quietButton =
  "inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[13px] text-ink-muted hover:bg-wash hover:text-ink";

export function PostReader({ post, posts, onTagClick, onNavigatePost }: PostReaderProps) {
  const MDXContent = POST_MAP[post.id];
  const { copied, copy } = useCopyToClipboard();
  const { title, date, tags } = post.frontmatter;

  // Same folder, oldest → newest, for prev/next
  const sameCategoryPosts = posts
    .filter((p) => p.path.join("/") === post.path.join("/"))
    .sort((a, b) => new Date(a.frontmatter.date).getTime() - new Date(b.frontmatter.date).getTime());
  const currentIndex = sameCategoryPosts.findIndex((p) => p.id === post.id);
  const prevPost = currentIndex > 0 ? sameCategoryPosts[currentIndex - 1] : null;
  const nextPost = currentIndex < sameCategoryPosts.length - 1 ? sameCategoryPosts[currentIndex + 1] : null;

  const relatedPosts = posts
    .filter((p) => p.id !== post.id)
    .filter((p) => p.frontmatter.tags?.some((tag) => tags?.includes(tag)))
    .slice(0, 3);

  const postUrl = () => `${window.location.origin}/post/${post.id}`;

  // Plain click → SPA navigation; modifier click → browser default (new tab)
  const navigate = (target: BlogPost) => (e: React.MouseEvent) => {
    if (!onNavigatePost || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    onNavigatePost(target);
  };

  return (
    <article className="min-w-0 flex-1 bg-paper px-6 pt-12 pb-20 md:px-10">
      <div className="mx-auto max-w-[680px]">
        <header className="mb-10">
          <CategoryMark path={post.path} />
          <h1 className="mt-3 break-keep text-balance text-[32px] leading-[1.25] font-bold tracking-[-0.02em] text-ink md:text-[36px]">
            {title}
          </h1>
          <div className="mt-4 flex items-center gap-4 text-[14px] text-ink-muted">
            <time dateTime={date}>{format(new Date(date), "yyyy년 M월 d일", { locale: ko })}</time>
            <span>{readingLabel(post.readingTime)}</span>
          </div>
        </header>

        <div className="prose-alice">
          {MDXContent ? (
            <MDXContent />
          ) : (
            <p className="text-ink-muted">이 글의 본문을 찾을 수 없어요. ({post.id})</p>
          )}
        </div>

        <footer className="mt-16 space-y-10 border-t border-line pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {tags && tags.length > 0 ? (
              <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[14px]">
                {tags.map((tag) => (
                  <li key={tag}>
                    <button type="button" onClick={() => onTagClick(tag)} className="text-ink-muted hover:text-link">
                      #{tag}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <span />
            )}
            <div className="flex gap-1">
              <button type="button" onClick={() => copy(postUrl())} className={quietButton}>
                {copied ? <Check className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
                {copied ? "링크 복사됨" : "링크 복사"}
              </button>
              <button type="button" onClick={() => window.open(postUrl(), "_blank")} className={quietButton}>
                <SquareArrowOutUpRight className="size-4" aria-hidden />
                새 탭에서 열기
              </button>
            </div>
          </div>

          {(prevPost || nextPost) && (
            <nav aria-label="이전 글과 다음 글" className="grid grid-cols-2 gap-6">
              {prevPost ? (
                <Link href={`/post/${prevPost.id}`} onClick={navigate(prevPost)} className="group">
                  <span className="text-[13px] text-ink-muted">이전 글</span>
                  <span className="mt-1 line-clamp-2 block text-[15px] font-medium text-ink group-hover:text-link">
                    {prevPost.frontmatter.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {nextPost && (
                <Link href={`/post/${nextPost.id}`} onClick={navigate(nextPost)} className="group text-right">
                  <span className="text-[13px] text-ink-muted">다음 글</span>
                  <span className="mt-1 line-clamp-2 block text-[15px] font-medium text-ink group-hover:text-link">
                    {nextPost.frontmatter.title}
                  </span>
                </Link>
              )}
            </nav>
          )}

          {relatedPosts.length > 0 && (
            <section>
              <h2 className="text-[15px] font-semibold text-ink">같은 태그의 글</h2>
              <ul className="mt-3 divide-y divide-line">
                {relatedPosts.map((related) => (
                  <li key={related.id}>
                    <Link href={`/post/${related.id}`} onClick={navigate(related)} className="group block py-3">
                      <CategoryMark path={related.path} />
                      <span className="mt-1 block text-[15px] font-medium text-ink group-hover:text-link">
                        {related.frontmatter.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </footer>
      </div>
    </article>
  );
}
