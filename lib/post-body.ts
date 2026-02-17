import fs from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";
import GithubSlugger from "github-slugger";

// Server-only: render an MDX post on the server and list its h2/h3 for the table of contents.

export interface Heading {
  depth: 2 | 3;
  text: string;
  id: string; // same slug rehype-slug gives the rendered heading
}

export async function loadPostBody(id: string) {
  const Body = (await import(`@/content/blog/${id}.mdx`)).default as ComponentType;
  const src = await fs.readFile(path.join(process.cwd(), "content/blog", `${id}.mdx`), "utf8");

  const slugger = new GithubSlugger();
  const headings: Heading[] = [...src.replace(/```[\s\S]*?```/g, "").matchAll(/^(##|###)\s+(.+)$/gm)].map((m) => {
    // strip inline JSX tags (<Term>…</Term>) and markdown so the text matches what rehype-slug sees
    const text = m[2].trim().replace(/<[^>]+>/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*_]/g, "");
    return { depth: m[1].length as 2 | 3, text, id: slugger.slug(text) };
  });

  // Reading time: Korean prose reads at about 500 characters a minute; code and markup are left out
  const prose = src.replace(/^---[\s\S]*?---/, "").replace(/```[\s\S]*?```/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, "");
  const minutes = Math.max(1, Math.round(prose.length / 500));

  return { Body, headings, minutes };
}
