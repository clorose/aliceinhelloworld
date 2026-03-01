"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { BookOpen, Moon, Sun } from "lucide-react";
import type { BlogPost } from "@/lib/posts";
import { categoryHref } from "@/lib/blog-nav";
import { TerminalModal } from "@/components/modals";
import { useGlobalShortcuts } from "@/hooks/useGlobalShortcuts";
import { useIsMac, useMounted } from "@/hooks/useClientValue";

const THEMES = [
  { id: "light", label: "라이트", Icon: Sun },
  { id: "sepia", label: "세피아", Icon: BookOpen },
  { id: "dark", label: "다크", Icon: Moon },
] as const;

/** Sticky ledger header: brand, home and whole-archive links, search page link (⌘K), theme (one icon button cycling light → sepia → dark; icon only, so its name stays "테마 바꾸기"). Posts load when the terminal first opens. */
export function BlogHeader({ total }: { total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  // Shelf links: the one holding the current page is marked
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const isMac = useIsMac();
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [terminalOpen, setTerminalOpen] = useState(false);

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

  // ⌘K: to the search page; on it, back to its box
  const openSearch = useCallback(() => {
    const box = document.getElementById("search-q");
    if (box) box.focus();
    else router.push("/search");
  }, [router]);

  useGlobalShortcuts({
    onQuickSearch: openSearch,
    onTerminal: () => {
      ensurePosts();
      setTerminalOpen((v) => !v);
    },
    isTerminalOpen: terminalOpen,
  });

  const themeIndex = Math.max(0, THEMES.findIndex((t) => mounted && t.id === theme));
  const currentTheme = mounted ? THEMES[themeIndex] : null;
  const cycleTheme = () => setTheme(THEMES[(themeIndex + 1) % THEMES.length].id);

  return (
    <>
      <header className="blog-header">
        <div className="blog-header-inner">
          <Link href="/" className="blog-brand">
            <span className="blog-seal-dot" aria-hidden />
            <span>EX LIBRIS<span className="blog-brand-long"> · ALICE IN HELLOWORLD</span></span>
          </Link>
          <nav className="blog-ledger-nav" aria-label="상단 메뉴">
            <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>홈</Link>
            <Link href={categoryHref()} className="blog-archive-btn">전체 서고 ({String(total).padStart(2, "0")})</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/search" className="blog-pill" aria-label="글 검색">
              검색 <kbd className="hidden font-mono text-[12px] sm:inline">{isMac ? "⌘K" : "Ctrl K"}</kbd>
            </Link>
            <button
              type="button"
              onClick={cycleTheme}
              className="blog-pill blog-theme-btn"
              aria-label="테마 바꾸기"
              title={currentTheme ? `테마: ${currentTheme.label}` : "테마 바꾸기"}
              data-theme={currentTheme?.id}
            >
              {currentTheme ? <currentTheme.Icon size={14} aria-hidden /> : <span className="blog-theme-blank" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      <TerminalModal isOpen={terminalOpen} onClose={() => setTerminalOpen(false)} posts={posts ?? []} />
    </>
  );
}
