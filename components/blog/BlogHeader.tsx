"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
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

/** Sticky blog header: brand, search (⌘K), body serif toggle, theme. Posts load on first search. */
export function BlogHeader() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const isMac = useIsMac();
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [serif, setSerif] = useState(() => typeof document !== "undefined" && document.documentElement.dataset.body === "serif");

  const ensurePosts = useCallback(() => {
    if (posts) return;
    fetch("/api/posts")
      .then((r) => r.json())
      .then(setPosts)
      .catch(() => setPosts([]));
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

  const toggleSerif = () => {
    const next = !serif;
    setSerif(next);
    document.documentElement.dataset.body = next ? "serif" : "sans";
    try {
      localStorage.setItem(BODY_FONT_KEY, next ? "serif" : "sans");
    } catch {}
  };

  return (
    <>
      <header className="blog-header">
        <div className="blog-header-inner">
          <Link href="/" className="blog-brand">
            Alice in HelloWorld <em>· 서재</em>
          </Link>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openSearch} className="blog-pill" aria-label="글 검색">
              검색 <kbd className="font-mono text-[11px]">{isMac ? "⌘K" : "Ctrl K"}</kbd>
            </button>
            <button type="button" onClick={toggleSerif} aria-pressed={mounted && serif} className={cn("blog-pill hidden sm:inline-flex", mounted && serif && "is-active")}>
              본문 명조/고딕
            </button>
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
