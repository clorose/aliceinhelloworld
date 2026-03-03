import { Cormorant_Garamond, IBM_Plex_Mono, Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import { BlogHeader } from "@/components/blog/BlogHeader";
import { getAllPosts } from "@/lib/posts";
import { SITE_NAME } from "@/lib/site";
import "@/app/(blog)/blog.css";

// Shared by app/(blog)/layout.tsx and app/not-found.tsx, so both get the same fonts, header and footer (RSS link).
const serif = Noto_Serif_KR({ weight: ["500", "600", "700"], preload: false, variable: "--font-serif", display: "swap" });
// Latin display face for the home masthead
const display = Cormorant_Garamond({ weight: ["600"], subsets: ["latin"], variable: "--font-display", display: "swap" });

// Reading-room faces (design-proposals/home-seogo-a-1.html, post-seogo-gemini-3-1.html): Noto Sans KR for text,
// IBM Plex Mono for call numbers and labels. Code keeps Hack (--font-mono).
const sans = Noto_Sans_KR({ weight: ["400", "500", "600", "700"], preload: false, variable: "--font-sans-kr", display: "swap" });
const label = IBM_Plex_Mono({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-label", display: "swap" });

export async function BlogShell({ children }: { children: React.ReactNode }) {
  const total = (await getAllPosts()).length;
  return (
    <div className={`blog ${serif.variable} ${display.variable} ${sans.variable} ${label.variable}`}>
      <BlogHeader total={total} />
      {children}
      <footer className="blog-footer">
        <div className="blog-footer-inner">
          <span>{SITE_NAME}</span>
          <a href="/rss.xml">RSS 구독</a>
        </div>
      </footer>
    </div>
  );
}
