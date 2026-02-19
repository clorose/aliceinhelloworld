import { NextResponse } from "next/server";
import { getAllPosts } from "@/lib/posts";
import { addView, getViews } from "@/lib/views";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

// POST /api/views/ai/img/some-post — the post page sends this once per browser session.
// Only the production site counts, only for posts that exist, and not for crawlers.
export async function POST(req: Request, { params }: { params: Promise<{ id: string[] }> }) {
  const id = (await params).id.map(decodeURIComponent).join("/");
  if (!(await getAllPosts()).some((p) => p.id === id)) return NextResponse.json({ views: null }, { status: 404 });
  const counts = process.env.VERCEL_ENV === "production" && !BOT.test(req.headers.get("user-agent") ?? "");
  return NextResponse.json({ views: counts ? await addView(id) : await getViews(id) });
}
