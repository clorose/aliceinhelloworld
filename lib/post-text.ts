import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import type { BlogPost } from "@/lib/posts";

// Server-only: what a reader sees in a post, as plain lowercase text for search. Code stays in (people look for API names).

const toText = (mdx: string) =>
  mdx
    .split(/(```[\s\S]*?```|`[^`\n]+`)/)
    // odd parts are code; elsewhere drop JSX tags and link/image targets
    .map((part, i) => (i % 2 ? part : part.replace(/<\/?[A-Za-z][^>]*>/g, "").replace(/\]\([^)]*\)/g, "]").replace(/[*[\]]/g, "")))
    .join("")
    .replace(/`/g, "")
    .toLowerCase();

/** Post id → body text */
export async function loadPostTexts(posts: BlogPost[]) {
  return new Map(
    await Promise.all(
      posts.map(async (p) => {
        const src = await fs.readFile(path.join(process.cwd(), "content/blog", `${p.id}.mdx`), "utf8");
        return [p.id, toText(matter(src).content)] as const;
      }),
    ),
  );
}
