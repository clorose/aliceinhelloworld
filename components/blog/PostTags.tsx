import Link from "next/link";
import { tagHref } from "@/lib/blog-nav";

/** Tags under a post; each links to its tag page */
export function PostTags({ tags }: { tags: string[] }) {
  return (
    <p className="mt-10 flex flex-wrap gap-2">
      {tags.map((t) => (
        <Link key={t} href={tagHref(t)} className="blog-pill">
          #{t}
        </Link>
      ))}
    </p>
  );
}
