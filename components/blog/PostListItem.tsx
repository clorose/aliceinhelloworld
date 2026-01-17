import Link from "next/link";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { BlogPost } from "@/lib/posts";
import { CategoryMark } from "./CategoryMark";

/** reading-time's "3 min read" → "3분 분량" */
export function readingLabel(readingTime: string): string {
  const minutes = parseInt(readingTime, 10);
  return Number.isNaN(minutes) ? readingTime : `${minutes}분 분량`;
}

interface PostListItemProps {
  post: BlogPost;
  /** Intercept plain clicks (e.g. SPA navigation); modifier clicks still open normally */
  onNavigate?: (post: BlogPost) => void;
}

export function PostListItem({ post, onNavigate }: PostListItemProps) {
  const { title, description, date, tags } = post.frontmatter;

  return (
    <li className="border-b border-line last:border-b-0">
      <Link
        href={`/post/${post.id}`}
        onClick={(e) => {
          if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          onNavigate(post);
        }}
        className="group block py-6"
      >
        <CategoryMark path={post.path} />
        <h2 className="mt-2 break-keep text-[19px] leading-snug font-semibold text-ink group-hover:text-link">
          {title}
        </h2>
        {description && (
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-ink-muted">{description}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted">
          <time dateTime={date}>{format(new Date(date), "yyyy년 M월 d일", { locale: ko })}</time>
          <span>{readingLabel(post.readingTime)}</span>
          {tags && tags.length > 0 && (
            <span className="flex flex-wrap gap-x-2">
              {tags.slice(0, 3).map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}
