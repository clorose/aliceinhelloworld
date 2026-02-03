"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useTheme } from "next-themes";
import type { BlogPost } from "@/lib/posts";
import { postHref } from "@/lib/blog-nav";
import { cn } from "@/lib/design-tokens";
import { QuickSearch } from "@/components/quick-search/QuickSearch";
import { TerminalModal } from "@/components/modals";
import { useGlobalShortcuts } from "@/hooks/useGlobalShortcuts";
import { useIsMac, useMounted } from "@/hooks/useClientValue";
import { BODY_FONT_KEY } from "@/lib/body-font";

const THEMES = [
  { id: "light", label: "라이트" },
  { id: "sepia", label: "세피아" },
  { id: "dark", label: "다크" },
] as const;

/** Sticky blog header: brand, search (⌘K), body font (고딕/명조), theme. Posts load on first search. */
export function BlogHeader() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const isMac = useIsMac();
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [serif, setSerif] = useState(() => typeof document !== "undefined" && document.documentElement.dataset.body === "serif");

  const loading = useRef(false);

  // Fetch once; on failure stay null so the next open retries
  const ensurePosts = useCallback(() => {
    if (posts || loading.current) return;
    loading.current = true;
    fetch("/api/posts")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setPosts)
      .catch(() => {})
      .finally(() => {
        loading.current = false;
      });
  }, [posts]);

  const openSearch = useCallback(() => {
    ensurePosts();
    setSearchOpen((v) => !v);
  }, [ensurePosts]);

  useGlobalShortcuts({
    onQuickSearch: openSearch,
    onTerminal: () => {
      ensurePosts();
      setTerminalOpen((v) => !v);
    },
    isTerminalOpen: terminalOpen,
  });

  const applyBodyFont = (next: boolean) => {
    setSerif(next);
    document.documentElement.dataset.body = next ? "serif" : "sans";
    try {
      localStorage.setItem(BODY_FONT_KEY, next ? "serif" : "sans");
    } catch {}
  };

  const themeIndex = Math.max(0, THEMES.findIndex((t) => mounted && t.id === theme));
  const currentTheme = mounted ? THEMES[themeIndex] : { id: "", label: "테마" };
  const cycleTheme = () => setTheme(THEMES[(themeIndex + 1) % THEMES.length].id);

  return (
    <>
      <header className="blog-header">
        <div className="blog-header-inner">
          <Link href="/" className="blog-brand">
            Alice in HelloWorld <em>· 서재</em>
          </Link>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openSearch} className="blog-pill" aria-label="글 검색">
              검색 <kbd className="hidden font-mono text-[11px] sm:inline">{isMac ? "⌘K" : "Ctrl K"}</kbd>
            </button>
            <button type="button" onClick={() => applyBodyFont(!serif)} className="blog-pill" aria-label="본문 글꼴 바꾸기">
              {/* Label follows html[data-body], which BODY_FONT_SCRIPT sets before paint — no placeholder flash */}
              <span className="blog-font-sans">고딕</span>
              <span className="blog-font-serif">명조</span>
            </button>
            <span className="md:hidden">
              <button type="button" onClick={cycleTheme} className="blog-pill" aria-label="테마 바꾸기">
                {currentTheme.label}
              </button>
            </span>
            <div className="hidden items-center gap-2 md:flex" role="group" aria-label="테마">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  aria-pressed={mounted && theme === t.id}
                  className={cn("blog-pill", mounted && theme === t.id && "is-active")}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <QuickSearch
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        posts={posts ?? []}
        onOpenPost={(p) => {
          setSearchOpen(false);
          router.push(postHref(p.id));
        }}
      />
      <TerminalModal isOpen={terminalOpen} onClose={() => setTerminalOpen(false)} posts={posts ?? []} />
    </>
  );
}
