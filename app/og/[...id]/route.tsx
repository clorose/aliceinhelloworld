import { getAllPosts } from "@/lib/posts";
import { domainLabel } from "@/lib/domains";
import { ogCard } from "@/lib/og";

// Post link-preview card. Not an opengraph-image file: the post route's [...id] catch-all would swallow its URL.
// Every card is drawn at deploy time, not on every request
export const dynamic = "force-static";
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ id: p.id.split("/") }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string[] }> }) {
  const id = (await params).id.map(decodeURIComponent).join("/");
  const post = (await getAllPosts()).find((p) => p.id === id);
  if (!post) return new Response("Not found", { status: 404 });
  return ogCard({ label: [domainLabel(post.path[0]), ...post.path.slice(1)].join(" / "), title: post.frontmatter.title });
}
