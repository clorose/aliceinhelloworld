import { Cormorant_Garamond, Gowun_Batang, Noto_Serif_KR } from "next/font/google";
import { BlogHeader } from "@/components/blog/BlogHeader";
import "@/app/(blog)/blog.css";

// Shared by app/(blog)/layout.tsx and app/not-found.tsx, so both get the same fonts and header.
// Design: design-proposals/final-c-magazine.html
const serif = Noto_Serif_KR({ weight: ["500", "600", "700"], preload: false, variable: "--font-serif", display: "swap" });
// Latin display face for the home masthead
const display = Cormorant_Garamond({ weight: ["600"], subsets: ["latin"], variable: "--font-display", display: "swap" });
const serifBody = Gowun_Batang({ weight: ["400", "700"], preload: false, variable: "--font-serif-body", display: "swap" });

// Variable Pretendard: real 500–800 weights for headings (the local subset is Regular only)
const PRETENDARD_VARIABLE =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

export function BlogShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`blog ${serif.variable} ${serifBody.variable} ${display.variable}`}>
      <link rel="stylesheet" href={PRETENDARD_VARIABLE} precedence="default" />
      <BlogHeader />
      {children}
    </div>
  );
}
