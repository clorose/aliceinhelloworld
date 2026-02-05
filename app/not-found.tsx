import Link from "next/link";
import { BlogShell } from "@/components/blog/BlogShell";
import { categoryHref } from "@/lib/blog-nav";

export default function NotFound() {
  return (
    <BlogShell>
      <main className="blog-404">
        <Link href="/" className="blog-404-bottle" aria-label="DRINK ME — 서재 홈으로 돌아가기" title="DRINK ME · 서재 홈으로 돌아가기">
          <svg viewBox="16 0 220 175" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <ellipse cx="110" cy="150" rx="56" ry="9" fill="var(--link-soft)" stroke="var(--line)" strokeWidth="1.2" />
            <g className="blog-404-float">
              <rect x="99" y="24" width="22" height="14" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
              <rect x="94" y="38" width="32" height="6" rx="3" fill="var(--paper-raised)" stroke="var(--ink)" strokeWidth="1.5" />
              <path
                d="M100 44 L100 62 C78 70, 72 90, 72 112 C72 132, 86 144, 110 144 C134 144, 148 132, 148 112 C148 90, 142 70, 120 62 L120 44"
                fill="var(--paper-raised)"
                stroke="var(--ink)"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M77 110 Q94 104 110 110 T143 110 C143 128, 130 139, 110 139 C90 139, 77 128, 77 110 Z"
                fill="var(--link-soft)"
                stroke="var(--link)"
                strokeWidth="1.2"
              />
              <path d="M120 54 C136 52, 148 62, 146 74" stroke="var(--ink-muted)" strokeWidth="1.2" />
              <g transform="translate(132, 70) rotate(8)">
                <rect x="0" y="0" width="48" height="28" rx="3" fill="var(--paper)" stroke="var(--link)" strokeWidth="1.4" />
                <text x="24" y="12" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fontWeight="700" fill="var(--link)">
                  DRINK ME
                </text>
                <text x="24" y="22" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="7.5" fill="var(--ink-muted)">
                  404 ml
                </text>
              </g>
            </g>
          </svg>
        </Link>

        <span className="blog-404-badge">404 · DOWN THE RABBIT HOLE</span>
        <h1>
          “토끼굴을 너무 깊이
          <br />
          내려오신 것 같습니다.”
        </h1>
        <p className="blog-404-sub">
          이곳에는 아직 쓰이지 않은 페이지뿐입니다.
          <br />
          물약을 마시거나 아래 버튼으로 서재로 돌아가 보세요.
        </p>

        <div className="blog-404-divider" aria-hidden="true" />

        <div className="blog-404-actions">
          <Link href="/" className="blog-404-btn is-primary">
            서재 홈으로 돌아가기
          </Link>
          <Link href={categoryHref()} className="blog-404-btn">
            전체 글 보기
          </Link>
          <Link href="/desktop" className="blog-404-btn">
            데스크톱 화면
          </Link>
        </div>
      </main>
    </BlogShell>
  );
}
