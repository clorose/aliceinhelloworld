import { Gowun_Batang, Noto_Serif_KR } from "next/font/google";
import { BlogHeader } from "@/components/blog/BlogHeader";
import "./blog.css";

// Blog UI (/, /category, /post) — design-proposals/final-c-magazine.html
const serif = Noto_Serif_KR({ weight: ["500", "600", "700"], preload: false, variable: "--font-serif", display: "swap" });
const serifBody = Gowun_Batang({ weight: ["400", "700"], preload: false, variable: "--font-serif-body", display: "swap" });

// Variable Pretendard: real 500–800 weights for headings (the local subset is Regular only)
const PRETENDARD_VARIABLE =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`blog ${serif.variable} ${serifBody.variable}`}>
      <link rel="stylesheet" href={PRETENDARD_VARIABLE} precedence="default" />
      <BlogHeader />
      {children}
    </div>
  );
}
